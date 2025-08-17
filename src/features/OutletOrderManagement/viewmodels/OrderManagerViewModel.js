import { writable, get } from "svelte/store";

import { addToast } from "$lib/viewmodels/ToastViewModel";
import { fetchOrders } from "../services/fetchOrders";


export const orderList = writable([]);
export const isOrderLoading = writable(false);
export const paginationData = writable({});
export const orderStatusCount = writable({});







export const fetchFilteredOrders = async (filters = {}) => {
    try {
        isOrderLoading.set(true);

        // 1. Clean non-ID filters
        const {
            nsmId,
            rsmId,
            asmId,
            stlId,
            distId,
            ...restFilters
        } = filters;

        const cleanedRest = Object.fromEntries(
            Object.entries(restFilters).filter(
                ([, value]) => value !== null && value !== undefined && value !== ''
            )
        );

        // 2. Determine userIdOfInterest from priority
        const priorityKeys = ["distId", "stlId", "asmId", "rsmId", "nsmId"];
        const idMap = { distId, stlId, asmId, rsmId, nsmId };
        const selectedKey = priorityKeys.find((key) => idMap[key]);

        // If a valid user ID is found, add it as userIdOfInterest
        if (selectedKey) {
            cleanedRest.userIdOfInterest = idMap[selectedKey];
        }

        const response = await fetchOrders(cleanedRest);
        console.log(response)

        orderList.set(response.data);
        paginationData.set(response.paginationData);
        orderStatusCount.set(response.statusCounts);


        if (response.data.length === 0) {
            addToast({ type: "info", message: "No orders found." });
        }
    } catch (error) {
        addToast({
            type: "error",
            message: error?.response?.data?.message || error.message || "Something went wrong."
        });
        console.error("Error listing orders:", error);
    } finally {
        isOrderLoading.set(false);
    }
};


