import { writable } from "svelte/store";
import fetchPrimaryOrders from "../services/fetchPrimaryOrders";
import deletePrimaryOrder from "../services/deletePrimaryOrder";
import createPrimaryOrder from "../services/createPrimaryOrder";
import updatePrimaryOrder from "../services/updatePrimaryOrder";
import { addToast } from "$lib/viewmodels/ToastViewModel";



export const isPrimaryOrdersLoading = writable(false);
export const primaryOrders = writable([]);
export const paginationData = writable({});
export const selectedPrimaryOrder = writable({});

export const modalStatus = writable({
    create: false,
    update: false,
    delete: false
});


export const updateModalStatus = (key, value) => {
    modalStatus.update(status => ({ ...status, [key]: value }));
};

export const resetModalStatus = () => {
    modalStatus.set({ create: false, update: false, delete: false });
};

export const reset = () => {
    isPrimaryOrdersLoading.set(false);
    primaryOrders.set([]);
    paginationData.set({});
    selectedPrimaryOrder.set({});
    resetModalStatus();
};


export const setSelectedPrimaryOrder = (data) => {
    selectedPrimaryOrder.set(data);
};


export const handleFetchPrimaryOrderList = async (filters = {}) => {
    console.log("Filters ", filters)
    isPrimaryOrdersLoading.set(true);

    try {
        const { tenantId, startDate, page, limit, endDate } = filters;

        const priorityKeys = ["stlId", "asmId", "rsmId", "nsmId"];
        const selectedKey = priorityKeys.find((key) => filters[key]);

        const requestParams = {
            page,
            limit,
            startDate,
            endDate,
            tenantId,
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

        const response = await fetchPrimaryOrders(requestParams);
        console.log(response);

        primaryOrders.set(response.data || []);
        paginationData.set(response.paginationData || {});
    } catch (error) {
        addToast({ type: "error", message: error.message || "Failed to fetch primary orders." });
    } finally {
        isPrimaryOrdersLoading.set(false);
    }
};


export const handlePrimaryOrderDelete = async (primaryOrder) => {
    try {
        await deletePrimaryOrder(primaryOrder._id);

        addToast({ type: "success", message: "Primary Order deleted successfully." });
        await handleFetchPrimaryOrderList();
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error deleting Primary Order:", error);
    }

};

export const handlePrimaryOrderCreate = async (primaryOrder) => {
    try {
        const response = await createPrimaryOrder(primaryOrder);


        await handleFetchPrimaryOrderList();
        addToast({ type: "success", message: "Primary Order created successfully." });

    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error creating Primary:", error);
    }
}

export const handlePrimaryOrderUpdate = async (updatedPrimaryOrder) => {
    try {

        console.log("updatedPrimaryOrder", updatedPrimaryOrder)
        const { _id, tenantId, ...rest } = updatedPrimaryOrder
        const response = await updatePrimaryOrder(_id, rest);


        await handleFetchPrimaryOrderList();
        addToast({ type: "success", message: "Primary Order updated successfully." });


    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error updating Primary Order:", error);
    }
}