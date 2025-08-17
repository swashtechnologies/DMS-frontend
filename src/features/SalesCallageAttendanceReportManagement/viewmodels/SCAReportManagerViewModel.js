import { writable } from "svelte/store";
import fetchSCAReports from "../services/fetchSCAReports";
import { addToast } from "$lib/viewmodels/ToastViewModel";

export const isSCAReportLoading = writable(false);
export const SCAReportList = writable([]);
export const paginationData = writable({});



export const handleSCAReportList = async (filters = {}) => {
    isSCAReportLoading.set(true);
    console.log("Given filters",filters);

    try {
        const { tenantId, startDate, endDate } = filters;

        const priorityKeys = ["distId", "stlId", "asmId", "rsmId", "nsmId"];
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

        console.log(requestParams);
        const response = await fetchSCAReports(requestParams);
        console.log(response);

        SCAReportList.set(response.data || []);
        paginationData.set(response.pagination || {});
    } catch (error) {
        addToast({ type: "error", message: error.message || "Failed to fetch reports." });
    } finally {
        isSCAReportLoading.set(false);
    }
};

