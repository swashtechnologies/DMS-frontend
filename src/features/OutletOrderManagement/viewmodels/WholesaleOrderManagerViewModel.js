import { writable, get } from "svelte/store";

import { addToast } from "$lib/viewmodels/ToastViewModel";
import { fetchWholesaleOrders } from "../services/fetchWholesaleOrders";


export const WholesaleOrderList = writable([]);
export const isWholesaleOrderLoading = writable(false);
export const paginationData = writable({});
export const WholesaleOrderStatusCount = writable({});







export const fetchFilteredWholesaleOrders = async (filters = {}) => {
    try {
        isWholesaleOrderLoading.set(true);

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
        const idMap = { stlId, asmId, rsmId, nsmId };
        const selectedKey = priorityKeys.find((key) => idMap[key]);

        // If a valid user ID is found, add it as userIdOfInterest
        if (selectedKey) {
            cleanedRest.userIdOfInterest = idMap[selectedKey];
        }

        const response = await fetchWholesaleOrders(cleanedRest);
        console.log(response)

        WholesaleOrderList.set(response.data);
        paginationData.set(response.paginationData);
        WholesaleOrderStatusCount.set(response.statusCounts);


        if (response.data.length === 0) {
            addToast({ type: "info", message: "No WholesaleOrders found." });
        }
    } catch (error) {
        addToast({
            type: "error",
            message: error?.response?.data?.message || error.message || "Something went wrong."
        });
        console.error("Error listing WholesaleOrders:", error);
    } finally {
        isWholesaleOrderLoading.set(false);
    }
};


