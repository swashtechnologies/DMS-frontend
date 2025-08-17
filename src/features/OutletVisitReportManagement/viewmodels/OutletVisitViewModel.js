import { writable, get } from "svelte/store";

import { addToast } from "$lib/viewmodels/ToastViewModel";
import fetchOutletVisits from "../services/fetchOutletVisits";


export const outletVisitList = writable([]);
export const isOutletVisitLoading = writable(false);
export const paginationData = writable({});



export const fetchFilteredOutletVisits = async (filters = {}) => {
    try {
        isOutletVisitLoading.set(true);

        // 1. Clean non-ID filters
        const {
            nsmId,
            rsmId,
            asmId,
            stlId,
            distId,
            dseId,
            ...restFilters
        } = filters;

        const cleanedRest = Object.fromEntries(
            Object.entries(restFilters).filter(
                ([, value]) => value !== null && value !== undefined && value !== ''
            )
        );

        // 2. Determine userIdOfInterest from priority
        const priorityKeys = ["dseId","distId", "stlId", "asmId", "rsmId", "nsmId"];
        const idMap = {dseId ,distId, stlId, asmId, rsmId, nsmId };
        const selectedKey = priorityKeys.find((key) => idMap[key]);

        // If a valid user ID is found, add it as userIdOfInterest
        if (selectedKey) {
            cleanedRest.userIdOfInterest = idMap[selectedKey];
        }

        console.log(cleanedRest)

        const response = await fetchOutletVisits(cleanedRest);
        console.log(response)

        outletVisitList.set(response.data);
        paginationData.set(response.paginationData);


        if (response.data.length === 0) {
            addToast({ type: "info", message: "No Outlet Visits found." });
        }
    } catch (error) {
        addToast({
            type: "error",
            message: error?.response?.data?.message || error.message || "Something went wrong."
        });
        console.error("Error listing Outlet Visits:", error);
    } finally {
        isOutletVisitLoading.set(false);
    }
};
