import { writable, get } from "svelte/store";
import updateUser from "../services/updateUser";
import fetchTenants from "../../TenantManagement/services/fetchTenants";
import fetchUsers from "../../UserManagement/services/fetchUsers";
import listPotentialSuperiors from "../services/fetchPotentialSuperiors";
import { listFilteredUsers } from "./UserManagerViewModel";
import listTerritoryForUserCreation from "../../TerritoryManagement/services/listTerritoryForUserCreation";
import { ensureArray, validatePasswordMatch, validateRequiredFields } from "$lib/helpers";
export const ROLE_HIERARCHY = {
    DSE: 'DIST',
    DIST: 'STL',
    STL: 'ASM',
    ASM: 'RSM',
    RSM: 'NSM',
    NSM: null,
};

export const ROLE_TERRITORY_MAPPING = {
    NSM: 'COUNTRY',
    RSM: 'PROVINCE',
    ASM: 'TOWN',
    STL: 'TOWN_AREA',
    DIST: 'AREA_ROUTE',
    DSE: 'AREA_ROUTE'
};

export const ROLES = [
    { label: "National Sales Manager", value: "NSM" },
    { label: "Regional Sales Manager", value: "RSM" },
    { label: "Area Sales Manager", value: "ASM" },
    { label: "Sales Team Leader", value: "STL" },
    { label: "Distributor", value: "DIST" },
    { label: "Distributor Sales Executive", value: "DSE" }
];

export const tenantsForUserEdit = writable([]);
export const potentialSuperiorsForUserEdit = writable([]);
export const territoriesForUserEdit = writable([]);
export const isEditingUser = writable(false);
export const roles = writable(ROLES);

export const fetchTenantsForUserEdit = async () => {
    try {
        const tenants = await fetchTenants();
        tenantsForUserEdit.set(tenants);
    } catch (error) {
        console.error('Error fetching tenants:', error);
    }

}

export const fetchPotentialSuperiorsForUserEdit = async (role, tenantId) => {
    try {
        if (role === 'NSM') {
            fetchTerritoriesForUserEdit(tenantId, role, null);
        }
        else {
            const potentialSuperiors = await listPotentialSuperiors(role, tenantId);
            potentialSuperiorsForUserEdit.set(potentialSuperiors);
        }

    } catch (error) {
        console.error('Error fetching potential superiors:', error);
    }
}

export const fetchTerritoriesForUserEdit = async (tenantId, roleOfInterest, superiorId) => {
    try {
        if (roleOfInterest == 'NSM') {
            const territories = await listTerritoryForUserCreation(tenantId, roleOfInterest, "COUNTRY", [], true);
            territoriesForUserEdit.set(territories);
        }
        else if (roleOfInterest == "DIST") {
            const selectedSuperior = get(potentialSuperiorsForUserEdit).find(s => s._id === superiorId);
            const territories = await listTerritoryForUserCreation(tenantId, roleOfInterest, "AREA_ROUTE", selectedSuperior?.territoryIds || [], true);
            territoriesForUserEdit.set(territories);
        }
        else if (roleOfInterest == "DSE") {
            const selectedSuperior = get(potentialSuperiorsForUserEdit).find(s => s._id === superiorId);
            const territories = await listTerritoryForUserCreation(tenantId, roleOfInterest, "AREA_ROUTE", selectedSuperior?.territoryIds || [], true);
            territoriesForUserEdit.set(territories);
        }
        else {
            const selectedSuperior = get(potentialSuperiorsForUserEdit).find(s => s._id === superiorId);
            const territories = await listTerritoryForUserCreation(tenantId, roleOfInterest, ROLE_TERRITORY_MAPPING[roleOfInterest], selectedSuperior?.territoryIds || [], true);
            territoriesForUserEdit.set(territories);
        }
        console.log("Fetched Territories ", get(territoriesForUserEdit));

    } catch (error) {
        console.error('Error fetching territories:', error);
    }

}

export const handleUpdateUser = async (user) => {
    try {
        // Remove empty fields, empty arrays, and profilePicture if it's a string
        const cleanedUser = Object.fromEntries(
            Object.entries(user).filter(([key, value]) => {
                if (key === "profilePicture" && typeof value === "string") return false;
                if (Array.isArray(value) && value.length === 0) return false;
                return value !== null && value !== undefined && value !== "";
            })
        );

        console.log("Updated User: ", cleanedUser);

        const updatedUser = await updateUser(cleanedUser);

        return true;
    } catch (error) {
        console.error(`Error in updating user:`, error);
        return false;
    }
};

