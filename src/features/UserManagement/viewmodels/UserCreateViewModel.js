import { writable, get } from "svelte/store";
import createUser from "../services/createUser";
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

export const tenantsForUserCreation = writable([]);
export const potentialSuperiorsForUserCreation = writable([]);
export const territoriesForUserCreation = writable([]);
export const isCreatingUser = writable(false);
export const roles = writable(ROLES);

export const fetchTenantsForUserCreation = async () => {
    try {
        const tenants = await fetchTenants();
        tenantsForUserCreation.set(tenants);
    } catch (error) {
        console.error('Error fetching tenants:', error);
    }

}

export const fetchPotentialSuperiorsForUserCreation = async (role, tenantId) => {
    try {
        if (role === 'NSM') {
            fetchTerritoriesForUserCreation(tenantId, role, null);
        }
        else {
            const potentialSuperiors = await listPotentialSuperiors(role, tenantId);
            potentialSuperiorsForUserCreation.set(potentialSuperiors);
        }

    } catch (error) {
        console.error('Error fetching potential superiors:', error);
    }
}

export const fetchTerritoriesForUserCreation = async (tenantId, roleOfInterest, superiorId) => {
    try {
        if (roleOfInterest == 'NSM') {
            const territories = await listTerritoryForUserCreation(tenantId, roleOfInterest, "COUNTRY", []);
            territoriesForUserCreation.set(territories);
        }
        else if (roleOfInterest == "DIST") {
            const selectedSuperior = get(potentialSuperiorsForUserCreation).find(s => s._id === superiorId);
            const territories = await listTerritoryForUserCreation(tenantId, roleOfInterest, "AREA_ROUTE", selectedSuperior?.territoryIds || []);
            territoriesForUserCreation.set(territories);
        }
        else if (roleOfInterest == "DSE") {
            const selectedSuperior = get(potentialSuperiorsForUserCreation).find(s => s._id === superiorId);
            const territories = await listTerritoryForUserCreation(tenantId, roleOfInterest, "AREA_ROUTE", selectedSuperior?.territoryIds || []);
            territoriesForUserCreation.set(territories);
        }
        else {
            const selectedSuperior = get(potentialSuperiorsForUserCreation).find(s => s._id === superiorId);
            const territories = await listTerritoryForUserCreation(tenantId, roleOfInterest, ROLE_TERRITORY_MAPPING[roleOfInterest], selectedSuperior?.territoryIds || []);
            territoriesForUserCreation.set(territories);
        }

    } catch (error) {
        console.error('Error fetching territories:', error);
    }

}

export const handleCreateUser = async (user) => {
    try {

        // Remove empty fields and profilePicture if it's a string
        const cleanedUser = Object.fromEntries(
            Object.entries(user).filter(([key, value]) => {
                if (key === "profilePicture" && typeof value === "string") return false;
                return value !== null && value !== undefined && value !== "";
            })
        );

     


        const createdUser = await createUser(cleanedUser);
       
        return true;
    } catch (error) {
        console.error(`Error in creating user:`, error);

        return false;
    }
}