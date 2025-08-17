import { writable, get } from "svelte/store";

import { addToast } from "$lib/viewmodels/ToastViewModel";
import fetchWholesaleOutletVisits from "../services/fetchWholesaleOutletVisits";



export const wholesaleOutletVisitList = writable([]);
export const isWholesaleOutletVisitLoading = writable(false);
export const paginationData = writable({});



export const fetchFilteredWholesaleOutletVisits = async (filters = {}) => {
    try {
        isWholesaleOutletVisitLoading.set(true);

        // 1. Clean non-ID filters
        const {
            nsmId,
            rsmId,
            asmId,
            stlId,
            ...restFilters
        } = filters;

        const cleanedRest = Object.fromEntries(
            Object.entries(restFilters).filter(
                ([, value]) => value !== null && value !== undefined && value !== ''
            )
        );

        // 2. Determine userIdOfInterest from priority
        const priorityKeys = ["stlId", "asmId", "rsmId", "nsmId"];
        const idMap = {stlId, asmId, rsmId, nsmId };
        const selectedKey = priorityKeys.find((key) => idMap[key]);

        // If a valid user ID is found, add it as userIdOfInterest
        if (selectedKey) {
            cleanedRest.userIdOfInterest = idMap[selectedKey];
        }

        console.log(cleanedRest)

        const response = await fetchWholesaleOutletVisits(cleanedRest);
        console.log(response)

        wholesaleOutletVisitList.set(response.data);
        paginationData.set(response.paginationData);


        if (response.data.length === 0) {
            addToast({ type: "info", message: "No  Wholesale Outlet Visits found." });
        }
    } catch (error) {
        addToast({
            type: "error",
            message: error?.response?.data?.message || error.message || "Something went wrong."
        });
        console.error("Error listing Wholesale Outlet Visits:", error);
    } finally {
        isWholesaleOutletVisitLoading.set(false);
    }
};
