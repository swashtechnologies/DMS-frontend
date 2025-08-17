import { writable, get } from "svelte/store";
import { addToast } from "$lib/viewmodels/ToastViewModel";
import { fetchWholesaleOutlets } from "../services/fetchWholesaleOutlets";
import deleteOutlet from "../services/deleteOutlet";

// Initialize with default values
export const WholesaleOutletList = writable([]);
export const paginationData = writable({
    totalCount: 0,
    totalPages: 0,
    currentPage: 1,
    limit: 50
});
export const isWholesaleOutletsLoading = writable(false);

export const handleWholesaleOutletList = async (filters = {}) => {
    isWholesaleOutletsLoading.set(true);

    try {
        const { tenantId, startDate, page, limit, endDate } = filters;

        const priorityKeys = ["stlId", "asmId", "rsmId", "nsmId"];
        const selectedKey = priorityKeys.find((key) => filters[key]);

        const requestParams = {
            page,
            limit,
            startDate,
            endDate,
            tenantId
        };

        // Only include userIdOfInterest if a role-specific key is found
        if (selectedKey) {
            requestParams.userIdOfInterest = filters[selectedKey];
        }

        const response = await fetchWholesaleOutlets(requestParams);
        console.log(response);

        WholesaleOutletList.set(response.data || []);
        paginationData.set(response.paginationData|| {});
    } catch (error) {
        addToast({ type: "error", message: error.message || "Failed to fetch reports." });
    } finally {
        isWholesaleOutletsLoading.set(false);
    }
};

export const handleWholesaleOutletDelete = async (WholesaleOutlet) => {
    try {
        const response = await deleteOutlet(WholesaleOutlet);
        if (response.success) {
            addToast({ type: "success", message: "WholesaleOutlet deleted successfully." });
            await handleWholesaleOutletList();
        } else {
            addToast({ type: "error", message: response.message });
        }
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error deleting WholesaleOutlet:", error);
    }

};