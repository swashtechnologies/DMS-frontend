import { writable, get } from "svelte/store";

import { addToast } from "$lib/viewmodels/ToastViewModel";
import { fetchOutletsForMapping } from "../services/fetchOutletsForMapping";
import { fetchWholesaleOutletsForMapping } from "../services/fetchWholesaleOutletsForMapping";


export const outletList = writable([]);
export const isOutletLoading = writable(false);
export const paginationData = writable({});



export const fetchFilteredOutlets = async (isWholesale = false, filters = {}) => {
    try {
        isOutletLoading.set(true);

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
        const priorityKeys = ["dseId", "distId", "stlId", "asmId", "rsmId", "nsmId"];
        const idMap = { dseId, distId, stlId, asmId, rsmId, nsmId };
        const selectedKey = priorityKeys.find((key) => idMap[key]);

        // If a valid user ID is found, add it as userIdOfInterest
        if (selectedKey) {
            cleanedRest.userIdOfInterest = idMap[selectedKey];
        }

        console.log(cleanedRest)
        let response = null;
        if (isWholesale) {
            response = await fetchWholesaleOutletsForMapping(cleanedRest);
        }
        else {
            response = await fetchOutletsForMapping(cleanedRest);
        }

        console.log(response)

        outletList.set(response.data);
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
        isOutletLoading.set(false);
    }
};
