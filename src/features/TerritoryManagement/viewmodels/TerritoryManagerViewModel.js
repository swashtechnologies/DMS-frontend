import { writable, get } from "svelte/store";
import listTerritory from "../services/listTerritory";
import updateTerritory from "../services/updateTerritory";
import deleteTerritory from "../services/deleteTerritory";
import createTerritory from "../services/createTerritory";
import fetchTenants from "../../TenantManagement/services/fetchTenants";
import mapTerritoryLevelToParentLevel from "$lib/mapTerritorylevelToParentLevel";
import { addToast } from "$lib/viewmodels/ToastViewModel";

export const isTerritoriesLoading = writable(false);
export const parentTerritories = writable([]);
export const tenantListForTerritory = writable([]);
export const territories = writable([]);
export const selectedTenantId = writable("");
export const selectedParentTerritory = writable({ _id: "", name: "", parentTerritoryId: "" });
export const selectedTerritoryLevel = writable("");
export const selectedTerritory = writable({ _id: "", name: "", parentTerritoryId: "" });
export const modalStatus = writable({ create: false, update: false, delete: false });
export const territoryLevels = writable([{ label: "Country", value: "COUNTRY" }, { label: "Province", value: "PROVINCE" }, { label: "Town", value: "TOWN" }, { label: "Town Area", value: "TOWN_AREA" }, { label: "Area Route", value: "AREA_ROUTE" }]);
export const territoryFilters = writable({});
export const territoryFiltersForm = writable({});


export function setSelectedTenantId(id) {
    selectedTenantId.set(id);
}
export async function fetchFilteredTerritories() {
    try {
        isTerritoriesLoading.set(true);
        const filteredTerritories = await listTerritory(get(territoryFilters));
        territories.set(filteredTerritories);
    }
    catch (error) {
        console.error("Error fetching territories:", error);
    }
    finally {
        isTerritoriesLoading.set(false);
    }
}

export async function fetchTenantsForTerritory() {
    try {
        const tenants = await fetchTenants();
        tenantListForTerritory.set(tenants);
    } catch (error) {
        console.error('Error fetching tenants:', error);
    }
}

export async function fetchParentTerritories(tenantId,level) {
    const query = {}
    if (tenantId) {
        query.tenantId = tenantId;
    }
    if(level){
        query.level = level
    }
    if (level == "COUNTRY") {
        parentTerritories.set([]);
        return;
    }
    try {
        const parentLevel = mapTerritoryLevelToParentLevel(level);
        isTerritoriesLoading.set(true);
        const parentTerritoriesList = await listTerritory({ ...query, level: parentLevel });
        parentTerritories.set(parentTerritoriesList);
    }
    catch (error) {
        console.error("Error fetching parent territories:", error);
    }
    finally {
        isTerritoriesLoading.set(false);
    }
}

export async function setSelectedTerritory(territory) {
    selectedTerritory.set(territory || { _id: "", name: "", status: "" });
}

export function handleFilterChange(key, value) {
    if (value === "" || value === null || value === undefined ||
        (Array.isArray(value) && value.length === 0)) {
        console.log("Filter is empty");
        territoryFilters.update(filters => {
            const updatedFilters = { ...filters };
            delete updatedFilters[key]; // Properly remove the key
            return updatedFilters;
        });
        return;
    }
    territoryFilters.set({ ...get(territoryFilters), [key]: value });
}

export async function applyFilters() {
    await fetchFilteredTerritories();
}

export function clearFilters() {
    territoryFilters.set({});
    territoryFiltersForm.set({});
    return fetchFilteredTerritories();
}


export function updateModalStatus(key, value) {
    modalStatus.set({ ...get(modalStatus), [key]: value });
}

export async function handleCreateTerritory(data) {
    try {
        const response = await createTerritory(data);
        clearFilters();
        reset();
        addToast({ type: "success", message: "Territory created successfully" });
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error creating territory:", error);
    }
}

export async function handleUpdateTerritory(data) {
    try {
        const response = await updateTerritory(data);
        clearFilters();
        reset();
        addToast({ type: "success", message: "Territory updated successfully" });
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error updating territory:", error);
    }
}

export async function handleDeleteTerritory(territory) {
    try {
        const response = await deleteTerritory(territory);
        clearFilters();
        reset();
        addToast({ type: "success", message: "Territory deleted successfully" });
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error deleting territory:", error);
    }
}

export function reset() {
    selectedTerritory.set({ _id: "", name: "", status: "" });
    modalStatus.set({ create: false, update: false, delete: false });
}