import { writable, get } from "svelte/store";
import { addToast } from "$lib/viewmodels/ToastViewModel";
import { fetchOutlets } from "../services/fetchOutlets";
import { fetchWholesaleOutlets } from "../services/fetchWholesaleOutlets";
import deleteOutlet from "../services/deleteOutlet";

// Initialize with default values
export const outletList = writable([]);
export const paginationData = writable({
    totalCount: 0,
    totalPages: 0,
    currentPage: 1,
    limit: 50
});
export const isOutletsLoading = writable(false);

export const handleOutletList = async (filters = {}) => {
    isOutletsLoading.set(true);

    try {
        const { tenantId, startDate, page, limit, endDate } = filters;

        const priorityKeys = ["dseId","distId", "stlId", "asmId", "rsmId", "nsmId"];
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

        const response = await fetchOutlets(requestParams);
        console.log(response);

        outletList.set(response.data || []);
        paginationData.set(response.paginationData|| {});
    } catch (error) {
        addToast({ type: "error", message: error.message || "Failed to fetch reports." });
    } finally {
        isOutletsLoading.set(false);
    }
};

export const handleOutletDelete = async (outlet) => {
    try {
        const response = await deleteOutlet(outlet);
        if (response.success) {
            addToast({ type: "success", message: "Outlet deleted successfully." });
            await handleOutletList();
        } else {
            addToast({ type: "error", message: response.message });
        }
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error deleting outlet:", error);
    }

};