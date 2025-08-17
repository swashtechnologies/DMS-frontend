import { writable, get } from "svelte/store";
import { addToast } from "$lib/viewmodels/ToastViewModel";
import fetchPaymentCollection from "../services/fetchPaymentCollection";
import deletePaymentCollection from "../services/deletePaymentCollection";
import updatePaymentCollection from "../services/updatePaymentCollection";
import createPaymentCollection from "../services/createPaymentCollection";

// Initialize with default values
export const paymentCollectionList = writable([]);
export const paginationData = writable({
    totalCount: 0,
    totalPages: 0,
    currentPage: 1,
});
export const isPaymentCollectionsLoading = writable(false);
export const selectedPaymentCollection = writable(null);
export const modalStatus = writable({ create: false, update: false, delete: false });

export const resetModalStatus = () => {
    modalStatus.set({ create: false, update: false, delete: false });
};

export const updateModalStatus = (key, value) => {
    modalStatus.set({ ...get(modalStatus), [key]: value });
}

export const setSelectedPaymentCollection = (paymentCollection) => {
    selectedPaymentCollection.set(paymentCollection);
};

export const handlePaymentCollectionList = async (filters = {}) => {
    console.log("Filters ", filters)
    isPaymentCollectionsLoading.set(true);

    try {
        const { tenantId, paymentMode, bankName, includeHierarchy, startDate, page, limit, endDate } = filters;

        const priorityKeys = ["stlId", "asmId", "rsmId", "nsmId"];
        const selectedKey = priorityKeys.find((key) => filters[key]);

        const requestParams = {
            page,
            limit,
            startDate,
            endDate,
            tenantId,
            paymentMode,
            bankName,
            includeHierarchy
        };

        //filter out invalid requestParams
        Object.keys(requestParams).forEach((key) => {
            if (requestParams[key] === "" || requestParams[key] === null || requestParams[key] === undefined ||
                (Array.isArray(requestParams[key]) && requestParams[key].length === 0)) {
                delete requestParams[key];
            }
        });

        // Only include userIdOfInterest if a role-specific key is found
        if (selectedKey) {
            requestParams.userIdOfInterest = filters[selectedKey];
        }
        console.log("Filters ", requestParams)

        const response = await fetchPaymentCollection(requestParams);
        console.log(response);

        paymentCollectionList.set(response.data || []);
        paginationData.set(response.paginationData || {});
    } catch (error) {
        addToast({ type: "error", message: error.message || "Failed to fetch reports." });
    } finally {
        isPaymentCollectionsLoading.set(false);
    }
};

export const handlePaymentCollectionDelete = async (paymentCollection) => {
    try {
        const response = await deletePaymentCollection(paymentCollection._id);
        if (response.success) {
            addToast({ type: "success", message: "paymentCollection deleted successfully." });
            await handlePaymentCollectionList();
        } else {
            addToast({ type: "error", message: response.message });
        }
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error deleting paymentCollection:", error);
    }

};

export const handlePaymentCollectionCreate = async (paymentCollection) => {
    try {
        const response = await createPaymentCollection(paymentCollection);


        await handlePaymentCollectionList();
        addToast({ type: "success", message: "Payment Collection created successfully." });

    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error creating paymentCollection:", error);
    }
}

export const handlePaymentCollectionUpdate = async (updatedPaymentCollection) => {
    try {
        const response = await updatePaymentCollection(updatedPaymentCollection._id, updatedPaymentCollection.data);


        await handlePaymentCollectionList();
        addToast({ type: "success", message: "paymentCollection updated successfully." });


    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error updating paymentCollection:", error);
    }
}