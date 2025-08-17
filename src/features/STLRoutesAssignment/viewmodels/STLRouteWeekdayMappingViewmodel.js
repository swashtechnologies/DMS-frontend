import { writable, get } from "svelte/store";
import API from "$lib/API";
import fetchTenants from "../../TenantManagement/services/fetchTenants";
import fetchUsers from "../../UserManagement/services/fetchUsers";
import { addToast } from "$lib/viewmodels/ToastViewModel";
import createSTLRouteWeekdayMapping from "../services/createSTLRouteWeekdayMapping";
import listSTLRouteWeekdayMapping from "../services/listSTLRouteWeekdayMapping";
import deleteSTLRouteWeekdayMapping from "../services/deleteSTLRouteWeekdayMapping";
import updateSTLRouteWeekdayMapping from "../services/updateSTLRouteWeekdayMapping";
import listTerritory from "../../TerritoryManagement/services/listTerritory";

export const tenantsListForStlRouteWeekdayMapping = writable([]);
export const stlListForStlRouteWeekdayMapping = writable([]);
export const stlRoutes = writable([]);
export const selectedSTL = writable({});
export const isOperationOngoing = writable(false);
export const isSTLRouteWeekdayMappingLoading = writable(false);
export const stlRouteWeekdayMappings = writable([]);
export const selectedSTLRouteWeekdayMapping = writable({});
export const modalStatus = writable({ create: false, update: false, delete: false });
export const stlRouteWeekdayMappingFilters = writable({});
export const stlRouteWeekdayMappingFiltersForm = writable({});
export const paginationData = writable({});


export const fetchTenantsForSTLRouteWeekdayMapping = async () => {
    try {
        const tenants = await fetchTenants();
        tenantsListForStlRouteWeekdayMapping.set(tenants);
    }
    catch (err) {
        console.log(err);
        addToast({ type: "error", message: err.message });
    }


}

export const fetchRoutesForSTLRouteWeekdayMapping = async (parentTerritoryIds = []) => {
    try {
        const filters = { level: "AREA_ROUTE" };
        if (parentTerritoryIds.length > 0) {
            filters.parentTerritoryIds = parentTerritoryIds;
        }
        const routes = await listTerritory(filters);
        stlRoutes.set(routes);
    }
    catch (err) {
        console.log(err);
        addToast({ type: "error", message: err.message });
    }
}

export const fetchStlForSTLRouteWeekdayMapping = async (tenantId) => {
    try {
        const stls = await fetchUsers({
            tenantId,
            role: "STL"
        });
        stlListForStlRouteWeekdayMapping.set(stls);
    }
    catch (err) {
        console.log(err);
        addToast({ type: "error", message: err.message });
    }
}

export const handleCreateSTLRouteWeekdayMapping = async (data) => {
    try {
        isOperationOngoing.set(true);
        console.log(data)

        const res = await createSTLRouteWeekdayMapping(data);
        if (res.success) {
            addToast({ type: "success", message: "STLRouteWeekdayMapping created successfully" });
            return res;
        }
        else {
            throw new Error(res.message);
        }



    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error creating STLRouteWeekdayMapping:", error);
    }
    finally {
        isOperationOngoing.set(false);
    }
};

export const handleUpdateSTLRouteWeekdayMapping = async (data) => {
    try {
        isOperationOngoing.set(true);
        const res = await updateSTLRouteWeekdayMapping(data);
        if (res.success) {
            addToast({ type: "success", message: "STLRouteWeekdayMapping updated successfully" });
            return res;
        }
        else {
            throw new Error(res.message);
        }

    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error updating STLRouteWeekdayMapping:", error);
    }
    finally {
        isOperationOngoing.set(false);
    }
};

export const handleDeleteSTLRouteWeekdayMapping = async (data) => {
    try {
        isOperationOngoing.set(true);
        const res = await deleteSTLRouteWeekdayMapping(data);
        if (res.success) {
            addToast({ type: "success", message: "STLRouteWeekdayMapping deleted successfully" });
            return res;
        }
        throw new Error(res.message);

    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error deleting STLRouteWeekdayMapping:", error);
    }
    finally {
        isOperationOngoing.set(false);
    }
};

export const handleListSTLRouteWeekdayMapping = async (filters = {}) => {
    try {
        isSTLRouteWeekdayMappingLoading.set(true);
        const {
            search,
            tenantId,
            page,
            limit
        } = filters;
        const priorityKeys = ["stlId", "asmId", "rsmId", "nsmId"];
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
        const res = await listSTLRouteWeekdayMapping(requestParams);
        console.log("STL Route Mapping ", res)
        if (res.success) {
            stlRouteWeekdayMappings.set(res.data);
            paginationData.set(res.paginationData);
            return res;
        }
        throw new Error(res.message);


    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error fetching STLRouteWeekdayMappings:", error);
    } finally {
        isSTLRouteWeekdayMappingLoading.set(false);
    }
}



export const updateModalStatus = (key, value) => {
    modalStatus.set({ ...get(modalStatus), [key]: value });
}
export const reset = () => {


    modalStatus.set({ create: false, update: false, delete: false });
};

