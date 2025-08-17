import { writable, get } from "svelte/store";
import listSupplier from "../../SupplierManagement/services/listSupplier";
import fetchUsers from "../../UserManagement/services/fetchUsers";
import fetchTenants from "../../TenantManagement/services/fetchTenants";
import listInventory from "../services/listInventory";
import { addToast } from "$lib/viewmodels/ToastViewModel";


export const isInventoryLoading = writable(false);
export const inventoryList = writable([]);


export const selectedInventory = writable({});
export const selectedDistributor = writable({});
export const paginationData = writable({});


export const isDistributorSelectionEnabled = writable(false);


export const setSelectedInventory = (inventory) => {
    selectedInventory.set(inventory);
}









export const fetchFilteredInventory = async (filters = {}) => {
    try {
        isInventoryLoading.set(true);
        const {
            batchNumberSearch,
            productNameSearch,
            tenantId,
            startDate,
            endDate,
            page,
            limit
        } = filters;
        const priorityKeys = ["distId", "stlId", "asmId", "rsmId", "nsmId"];
        const selectedKey = priorityKeys.find((key) => filters[key]);
        const requestParams = {
            tenantId,
            batchNumberSearch,
            productNameSearch,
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
        const result = await listInventory(requestParams);
        inventoryList.set(result.data);
        paginationData.set({
            currentPage: result.paginationData.currentPage || 1,
            totalPages: result.paginationData.totalPages,
            totalCount: result.paginationData.totalCount
        });

        console.log(result)
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error('Error listing Inventory:', error);
    }
    finally {
        isInventoryLoading.set(false);
    }
}