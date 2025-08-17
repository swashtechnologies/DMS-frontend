import { writable, get } from "svelte/store";
import listSalesTarget from "../services/listSalesTarget";
import deleteSalesTarget from "../services/deleteSalesTarget";
import { addToast } from "$lib/viewmodels/ToastViewModel";

export const salesTargetList = writable([]);
export const isSalesTargetLoading = writable(false);
export const paginationData = writable({});
export const selectedSalesTarget = writable({});

export const modalStatus = writable({ create: false, update: false, delete: false });


export const updateModalStatus = (key, value) => {
    modalStatus.update((state) => {
        state[key] = value;
        return state;
    });
}

export const setSelectedSalesTarget = (SalesTarget) => {
    selectedSalesTarget.set(SalesTarget);
}

export const fetchSalesTarget = async (filters = {}) => {
    isSalesTargetLoading.set(true);
    try {

        const {
            tenantId,
            startDate,
            endDate,
            page,
            limit
        } = filters;

        const priorityKeys = ["dseId", "distId", "stlId", "asmId", "rsmId", "nsmId"];
        const selectedKey = priorityKeys.find((key) => filters[key]);

        const requestParams = {
            tenantId,
            startDate,
            endDate,
            page,
            limit,
        };

        if (selectedKey) {
            requestParams.userIdOfInterest = filters[selectedKey];
        }

        // Remove keys with null, undefined, or empty string values
        Object.keys(requestParams).forEach((key) => {
            const value = requestParams[key];
            if (value === null || value === undefined || value === "") {
                delete requestParams[key];
            }
        });
        const salesTargetListResponse = await listSalesTarget(requestParams);
        console.log(salesTargetListResponse);
        salesTargetList.set(salesTargetListResponse.data);
        paginationData.set(salesTargetListResponse.paginationData);

    }
    catch (error) {
        addToast({ type: "error", message: error.message });
    }
    finally {
        isSalesTargetLoading.set(false);
    }

}

export const handleDeleteSalesTarget = async (salesTarget) => {
    try {
        const response = await deleteSalesTarget(salesTarget);
        addToast({ type: "success", message: response.message });
        updateModalStatus('delete', false);
        fetchSalesTarget(get(filters));
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
    }
}