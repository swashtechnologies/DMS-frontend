import { writable, get } from "svelte/store";
import { addToast } from "$lib/viewmodels/ToastViewModel";
import { userStore } from "$lib/viewmodels/ProfileViewModel";
import API from "$lib/API";


import fetchTenants from "../../TenantManagement/services/fetchTenants";
import fetchUsers from "../../UserManagement/services/fetchUsers";
import listTerritory from "../../TerritoryManagement/services/listTerritory";

import createDSERouteWeekdayMapping from "../services/createDSERouteWeekdayMapping";
import listDSERouteWeekdayMapping from "../services/listDSERouteWeekdayMapping";
import deleteDSERouteWeekdayMapping from "../services/deleteDSERouteWeekdayMapping";
import updateDSERouteWeekdayMapping from "../services/updateDSERouteWeekdayMapping";

export const tenants = writable([]);
export const distributors = writable([]);
export const dses = writable([]);
export const selectedDSE = writable({});
export const dseRoutes = writable([]);
export const isDSERouteWeekdayMappingLoading = writable(false);
export const isOperationOngoing = writable(false);
export const dseRouteWeekdayMappings = writable([]);
export const selectedDSERouteWeekdayMapping = writable({});
export const modalStatus = writable({ create: false, update: false, delete: false });
export const dseRouteWeekdayMappingFilters = writable({ tenantId: get(userStore).tenantId });
export const dseRouteWeekdayMappingFiltersForm = writable({ tenantId: get(userStore).tenantId });
export const paginationData = writable({});
export const shouldEnableDistributorSelection = writable(false);
export const shouldEnableDseSelection = writable(false);


export const updateModalStatus = (key, value) => {
    modalStatus.set({ ...get(modalStatus), [key]: value });
};

export const setSelectedDSERouteWeekdayMapping = (data) => {
    selectedDSERouteWeekdayMapping.set(data);
};

export const fetchTenantsForDSERouteWeekdayMapping = async () => {
    try {
        const res = await fetchTenants();
        tenants.set(res);
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error fetching tenants:", error);
    }
}

export const fetchDistributorsForDSERouteWeekdayMapping = async (tenantId) => {
    try {
        const res = await fetchUsers({ tenantId, role: "DIST" });
        distributors.set(res);
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error fetching distributors:", error);
    }
}

export const fetchDsesForDSERouteWeekdayMapping = async (distributorId) => {
    try {
        const res = await fetchUsers({ reportsTo: distributorId, role: "DSE" });
        console.log(res)
        dses.set(res);
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error fetching dses:", error);
    }
}

export const handleCreateDSERouteWeekdayMapping = async (data) => {
    try {
        isOperationOngoing.set(true);
        const res = await createDSERouteWeekdayMapping(data);
        addToast({ type: "success", message: "DSERouteWeekdayMapping created successfully" });
        return res;
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error creating DSERouteWeekdayMapping:", error);

    }
    finally {
        isOperationOngoing.set(false);
    }
};

export const handleUpdateDSERouteWeekdayMapping = async (data) => {
    try {
        isOperationOngoing.set(true);
        const res = await updateDSERouteWeekdayMapping({ _id: data._id, weekdays: data.weekdays });
        addToast({ type: "success", message: "DSERouteWeekdayMapping updated successfully" });
        return res;
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error updating DSERouteWeekdayMapping:", error);
    }
    finally {
        isOperationOngoing.set(false);
    }
};

export const handleDeleteDSERouteWeekdayMapping = async (data) => {
    try {
        isOperationOngoing.set(true);
        const res = await deleteDSERouteWeekdayMapping(data);
        addToast({ type: "success", message: "DSERouteWeekdayMapping deleted successfully" });
        fetchDSERouteWeekdayMappings();
        return res;
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error deleting DSERouteWeekdayMapping:", error);
    }
    finally {
        isOperationOngoing.set(false);
    }
};

export const fetchDSERouteWeekdayMappings = async (filters = {}) => {
    try {
        isDSERouteWeekdayMappingLoading.set(true);
        const {
            search,
            tenantId,
            page,
            limit
        } = filters;
        const priorityKeys = ["dseId", "distId", "stlId", "asmId", "rsmId", "nsmId"];
        const selectedKey = priorityKeys.find((key) => filters[key]);
        const requestParams = {
            tenantId,
            search,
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
        const res = await listDSERouteWeekdayMapping(requestParams);
        console.log(res)
        dseRouteWeekdayMappings.set(res.data);
        paginationData.set(res.paginationData);
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error fetching DSERouteWeekdayMappings:", error);
    } finally {
        isDSERouteWeekdayMappingLoading.set(false);
    }
};

export const handleFilterChange = (key, value) => {
    if (value === "" || value === null || value === undefined ||
        (Array.isArray(value) && value.length === 0)) {
        console.log("Filter is empty");
        dseRouteWeekdayMappingFilters.update(filters => {
            const updatedFilters = { ...filters };
            delete updatedFilters[key]; // Properly remove the key
            return updatedFilters;
        });
        return;
    }
    dseRouteWeekdayMappingFilters.set({ ...get(dseRouteWeekdayMappingFilters), [key]: value });
}

export const reset = () => {


    modalStatus.set({ create: false, update: false, delete: false });
};

export const clearFilters = () => {
    dseRouteWeekdayMappingFilters.set({}); // Clear product filters
    dseRouteWeekdayMappingFiltersForm.set({}); // Clear product form filters
    return fetchDSERouteWeekdayMappings({}); // Fetch filtered products
};

export const applyFilters = () => fetchDSERouteWeekdayMappings(get(dseRouteWeekdayMappingFilters));