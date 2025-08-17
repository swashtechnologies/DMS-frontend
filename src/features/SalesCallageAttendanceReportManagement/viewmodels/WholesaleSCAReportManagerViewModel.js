import { writable } from "svelte/store";
import fetchWholesaleSCAReports from "../services/fetchWholesaleSCAReports";
import { addToast } from "$lib/viewmodels/ToastViewModel";

export const isWholesaleSCAReportLoading = writable(false);
export const WholesaleSCAReportList = writable([]);
export const paginationData = writable({});



export const handleWholesaleSCAReportList = async (filters = {}) => {
    isWholesaleSCAReportLoading.set(true);
    console.log(filters);

    try {
        const { tenantId, startDate, endDate } = filters;

        const priorityKeys = ["asmId", "rsmId", "nsmId"];
        const selectedKey = priorityKeys.find((key) => filters[key]);

        const requestParams = {
            startDate,
            endDate,
            tenantId
        };

        // Only include userIdOfInterest if a role-specific key is found
        if (selectedKey) {
            requestParams.userIdOfInterest = filters[selectedKey];
        }

        const response = await fetchWholesaleSCAReports(requestParams);
        console.log(response);

        WholesaleSCAReportList.set(response.data || []);
        paginationData.set(response.pagination || {});
    } catch (error) {
        addToast({ type: "error", message: error.message || "Failed to fetch reports." });
    } finally {
        isWholesaleSCAReportLoading.set(false);
    }
};

