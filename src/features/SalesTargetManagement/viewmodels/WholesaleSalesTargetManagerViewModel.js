import { writable, get } from "svelte/store";
import listWholesaleSalesTarget from "../services/listWholesaleSalesTarget";
import deleteWholesaleSalesTarget from "../services/deleteWholesaleSalesTarget";
import { addToast } from "$lib/viewmodels/ToastViewModel";

export const wholesaleSalesTargetList = writable([]);
export const isWholesaleSalesTargetLoading = writable(false);
export const paginationData = writable({});
export const selectedWholesaleSalesTarget = writable({});

export const modalStatus = writable({ create: false, update: false, delete: false });


export const updateModalStatus = (key, value) => {
    modalStatus.update((state) => {
        state[key] = value;
        return state;
    });
}

export const setSelectedWholesaleSalesTarget = (wholesaleSalesTarget) => {
    selectedWholesaleSalesTarget.set(wholesaleSalesTarget);
}

export const fetchWholesaleSalesTarget = async (filters = {}) => {
    isWholesaleSalesTargetLoading.set(true);
    try {

        const {
            tenantId,
            startDate,
            endDate,
            page,
            limit
        } = filters;

        const priorityKeys = ["stlId", "asmId", "rsmId", "nsmId"];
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
        const wholesaleSalesTargetListResponse = await listWholesaleSalesTarget(requestParams);
        console.log(wholesaleSalesTargetListResponse);
        wholesaleSalesTargetList.set(wholesaleSalesTargetListResponse.data);
        paginationData.set(wholesaleSalesTargetListResponse.paginationData);

    }
    catch (error) {
        addToast({ type: "error", message: error.message });
    }
    finally {
        isWholesaleSalesTargetLoading.set(false);
    }

}

export const handleDeleteWholesaleSalesTarget = async (wholesaleSalesTarget) => {
    try {
        const response = await deleteWholesaleSalesTarget(wholesaleSalesTarget);
        addToast({ type: "success", message: response.message });
        updateModalStatus('delete', false);
        fetchWholesaleSalesTarget(get(filters));
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
    }
}