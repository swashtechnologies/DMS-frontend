import { writable, derived, get } from "svelte/store";
import createUser from "../services/createUser";
import listUsers from "../services/fetchUsers";
import deleteUser from "../services/deleteUser";
import updateUser from "../services/updateUser";
import listPotentialSuperiors from "../services/fetchPotentialSuperiors";
import listTerritoryForUserCreation from "../../TerritoryManagement/services/listTerritoryForUserCreation";
import fetchTenants from "../../TenantManagement/services/fetchTenants";
import { isArray } from "class-validator";
import { ensureArray, validatePasswordMatch, validateRequiredFields } from "$lib/helpers";
import { userStore } from "$lib/viewmodels/ProfileViewModel";

// ==================== CONSTANTS ====================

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



// ==================== STORES ====================

// State stores
export const users = writable([]);
export const selectedUser = writable({});
export const userFilters = writable({
});
export const userFiltersForm = writable({
});
export const roles = writable(ROLES);
export const superiors = writable([]);
export const territories = writable([]);
export const tenantList = writable([]);

// UI control stores
export const isUsersLoading = writable(false);
export const isOperationOngoing = writable(false);
export const modalState = writable({
    create: false,
    update: false,
    delete: false
});

// Selection stores
export const selectedValues = writable({
    tenant: '',
    role: '',
    superior: '',
    territory: []
});

// Form enablement states - derived from selectedValues
export const formState = derived(selectedValues, ($selectedValues) => ({
    enableRoles: Boolean($selectedValues.tenant),
    enableSuperiors: Boolean($selectedValues.role) && $selectedValues.role !== 'NSM',
    enableTerritories: Boolean($selectedValues.role === 'NSM' || $selectedValues.superior)
}));

// Error handling store
export const errorState = writable({
    hasError: false,
    message: '',
    context: ''
});

// ==================== HELPER FUNCTIONS ====================

// Cache for territories to reduce API calls
const territoriesCache = new Map();





// ==================== DATA INITIALIZATION ====================

/**
 * Initialize tenants list
 * @returns {Promise<Array>} - The list of tenants
 */
export async function initializeTenantsList() {
    try {
        errorState.set({ hasError: false, message: '', context: '' });
        const tenantsList = await fetchTenants();
        tenantList.set(tenantsList || []);
        return tenantsList;
    } catch (error) {
        console.error(`Error in fetching tenants:`, error);
        errorState.set({
            hasError: true,
            message: error.message || 'An unexpected error occurred',
            context: 'fetching tenants'
        });
        return null;
    }
}

/**
 * List users with filters
 * @returns {Promise<Array>} - The filtered list of users
 */
export async function listFilteredUsers() {
    isUsersLoading.set(true);
    try {
        errorState.set({ hasError: false, message: '', context: '' });

        const rawFilters = get(userFilters);
        const cleanedFilters = Object.fromEntries(
            Object.entries(rawFilters).filter(
                ([_, value]) =>
                    value !== null &&
                    value !== undefined &&
                    value !== '' &&
                    !(Array.isArray(value) && value.length === 0)
            )
        );

        const usersList = await listUsers(cleanedFilters);
        console.log("Users list", usersList);
        users.set(usersList || []);
        return usersList;
    } catch (error) {
        console.error(`Error in fetching users:`, error);
        errorState.set({
            hasError: true,
            message: error.message || 'An unexpected error occurred',
            context: 'fetching users',
        });
        return null;
    } finally {
        isUsersLoading.set(false);
    }
}


// ==================== USER OPERATIONS ====================

/**
 * Create a new user
 * @param {Object} user - The user data
 * @returns {Promise<Object>} - The created user
 */
export async function handleCreateUser(user) {
    isOperationOngoing.set(true);
    try {
        errorState.set({ hasError: false, message: '', context: '' });
        const userData = { ...user };
        userData.tenantId = get(selectedValues).tenant;
        delete userData._id;

        // Process data
        userData.territoryIds = ensureArray(userData.territoryIds);
        validateRequiredFields(userData, ['email', 'username', 'tenantId', 'role']);
        validatePasswordMatch(userData.password, userData.confirmPassword);

        const createdUser = await createUser(userData);
        await listFilteredUsers();
        return createdUser;
    } catch (error) {
        console.error(`Error in creating user:`, error);
        errorState.set({
            hasError: true,
            message: error.message || 'An unexpected error occurred',
            context: 'creating user'
        });
        return null;
    } finally {
        reset();
        isOperationOngoing.set(false);
    }
}

/**
 * Update an existing user
 * @param {Object} user - The user data
 * @returns {Promise<Object>} - The updated user
 */
export async function handleUpdateUser(user) {
    isOperationOngoing.set(true);
    try {
        errorState.set({ hasError: false, message: '', context: '' });
        const userToUpdate = { ...user };
        const userId = userToUpdate._id;

        if (!userId) {
            throw new Error('User ID is required for update operation');
        }

        // Process data
        userToUpdate.territoryIds = ensureArray(userToUpdate.territoryIds);
        validatePasswordMatch(userToUpdate.password, userToUpdate.confirmPassword);

        // Handle password fields
        if (!userToUpdate.password && !userToUpdate.confirmPassword) {
            delete userToUpdate.password;
            delete userToUpdate.confirmPassword;
        }

        // Handle profile picture
        if (typeof userToUpdate.profilePicture === 'string') {
            delete userToUpdate.profilePicture;
        }

        const updatedUser = await updateUser(userToUpdate);

        users.update(current =>
            current.map(user => user._id === userId ? { ...user, ...updatedUser } : user)
        );

        return updatedUser;
    } catch (error) {
        console.error(`Error in updating user:`, error);
        errorState.set({
            hasError: true,
            message: error.message || 'An unexpected error occurred',
            context: 'updating user'
        });
        return null;
    } finally {
        reset();
        isOperationOngoing.set(false);
    }
}

/**
 * Delete a user
 * @returns {Promise<string>} - The ID of the deleted user
 */
export async function handleDeleteUser() {
    isOperationOngoing.set(true);
    try {
        errorState.set({ hasError: false, message: '', context: '' });
        const userToDelete = get(selectedUser);
        const userId = userToDelete._id;

        if (!userId) {
            throw new Error('User ID is required for delete operation');
        }

        await deleteUser(userToDelete);
        users.update(current => current.filter(user => user._id !== userId));
        return userId;
    } catch (error) {
        console.error(`Error in deleting user:`, error);
        errorState.set({
            hasError: true,
            message: error.message || 'An unexpected error occurred',
            context: 'deleting user'
        });
        return null;
    } finally {
        reset();
        isOperationOngoing.set(false);
    }
}

// ==================== FORM HANDLING ====================

/**
 * Handle tenant selection change
 * @param {Event} event - The change event
 * @returns {Promise<string>} - The selected tenant ID
 */
export async function handleTenantChange(tenantId) {


    try {
        errorState.set({ hasError: false, message: '', context: '' });
        selectedValues.update(values => ({ ...values, tenant: tenantId, role: '', superior: '', territory: [] }));

        // Reset dependent selections
        superiors.set([]);
        territories.set([]);

        // Update selected user with the new tenant
        selectedUser.update(user => ({ ...user, tenantId }));

        return tenantId;
    } catch (error) {
        console.error(`Error in changing tenant:`, error);
        errorState.set({
            hasError: true,
            message: error.message || 'An unexpected error occurred',
            context: 'changing tenant'
        });
        return null;
    }
}

/**
 * Handle role selection change
 * @param {Event} event - The change event
 * @returns {Promise<string>} - The selected role
 */
export async function handleRoleChange(role) {


    try {
        errorState.set({ hasError: false, message: '', context: '' });
        selectedValues.update(values => ({ ...values, role, superior: '', territory: [] }));

        // Reset territories
        territories.set([]);

        // Update selected user with the new role
        selectedUser.update(user => ({ ...user, role, reportsTo: '' }));

        if (role === 'NSM') {
            // For NSM, fetch country-level territories
            const availableTerritories = await listTerritoryForUserCreation("COUNTRY", []);
            territories.set(availableTerritories || []);
        } else if (role) {
            // For other roles, fetch available superiors
            const availableSuperiors = await listPotentialSuperiors(
                role,
                get(selectedValues).tenant
            );

            console.log("Available Superirors ", availableSuperiors, role);

            superiors.set(availableSuperiors || []);
        }

        return role;
    } catch (error) {
        console.error(`Error in changing role:`, error);
        errorState.set({
            hasError: true,
            message: error.message || 'An unexpected error occurred',
            context: 'changing role'
        });
        return null;
    }
}


export async function handleSuperiorChange(reportsTo) {
    const superiorId = reportsTo;



    try {
        errorState.set({ hasError: false, message: '', context: '' });
        selectedValues.update(values => ({ ...values, superior: superiorId, territory: [] }));

        // Update selected user with the new superior
        selectedUser.update(user => ({ ...user, reportsTo: superiorId, territoryIds: [] }));

        if (!superiorId) {
            territories.set([]);
            return null;
        }

        const selectedSuperior = get(superiors).find(s => s._id === superiorId);
        console.log("Selected Superiors", get(superiors), selectedSuperior, reportsTo);
        const parentTerritoryIds = selectedSuperior?.territoryIds || [];

        if (parentTerritoryIds.length > 0) {
            const role = get(selectedValues).role;
            const territoryType = ROLE_TERRITORY_MAPPING[role];

            const availableTerritories = await listTerritoryForUserCreation(territoryType, parentTerritoryIds, []);
            territories.set(availableTerritories || []);
        } else {
            territories.set([]);
        }

        return superiorId;
    } catch (error) {
        console.error(`Error in changing superior:`, error);
        errorState.set({
            hasError: true,
            message: error.message || 'An unexpected error occurred',
            context: 'changing superior'
        });
        return null;
    }
}

/**
 * Handle territory selection change
 * @param {Event} event - The change event
 * @returns {Array<string>} - The selected territory IDs
 */
export function handleTerritoryChange(event) {
    const select = event.target;
    let selectedTerritories = [];

    // Handle both single and multiple selections
    if (select.multiple) {
        selectedTerritories = Array.from(select.selectedOptions).map(option => option.value);
    } else if (select.value) {
        selectedTerritories = [select.value];
    }

    // Update the selected values
    selectedValues.update(values => ({ ...values, territory: selectedTerritories }));

    // Update the selected user
    selectedUser.update(user => ({ ...user, territoryIds: selectedTerritories }));

    return selectedTerritories;
}

/**
 * Handle profile picture change
 * @param {Event} event - The change event
 * @returns {Promise<string>} - The data URL of the profile picture
 */
export function handleProfilePictureChange(event) {
    const file = event.target.files[0];
    if (!file) return null;

    try {
        errorState.set({ hasError: false, message: '', context: '' });
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {

                resolve(reader.result);
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
        });
    } catch (error) {
        console.error(`Error in changing profile picture:`, error);
        errorState.set({
            hasError: true,
            message: error.message || 'An unexpected error occurred',
            context: 'changing profile picture'
        });
        return null;
    }
}

// ==================== FILTER HANDLING ====================

/**
 * Handle filter change
 * @param {string} name - The filter name
 * @param {any} value - The filter value
 */
export function handleFilterChange(name, value) {
    userFiltersForm.update(form => ({
        ...form,
        [name]: value
    }));

    const isEmpty = value === "" || value === null || value === undefined ||
        (Array.isArray(value) && value.length === 0);

    if (isEmpty) {
        userFilters.update(filters => {
            const updatedFilters = { ...filters };
            delete updatedFilters[name];
            return updatedFilters;
        });
        return;
    }

    userFilters.update(filters => ({
        ...filters,
        [name]: value
    }));
}

/**
 * Clear all filters
 * @returns {Promise<Array>} - The unfiltered list of users
 */
export function clearFilters() {
    userFilters.set({});
    userFiltersForm.set({});
    return listFilteredUsers();
}

/**
 * Apply filters
 * @returns {Promise<Array>} - The filtered list of users
 */
export function applyFilters() {
    const formValues = get(userFiltersForm);
    const filters = {};

    for (const [key, value] of Object.entries(formValues)) {
        const isEmpty = value === "" || value === null || value === undefined ||
            (Array.isArray(value) && value.length === 0);

        if (!isEmpty) {
            filters[key] = value;
        }
    }

    userFilters.set(filters);
    return listFilteredUsers();
}

// ==================== USER SELECTION ====================

/**
 * Set the selected user
 * @param {Object} user - The user to select
 */
export function setSelectedUser(user) {
    if (!user) {
        selectedUser.set({});
        selectedValues.set({ tenant: '', role: '', superior: '', territory: [] });
        return;
    }

    // Process user data
    const processedUser = { ...user };
    processedUser.territoryIds = ensureArray(processedUser.territoryIds);

    selectedUser.set(processedUser);

    // Update selection values based on the user
    selectedValues.set({
        tenant: processedUser.tenantId || '',
        role: processedUser.role || '',
        superior: processedUser.reportsTo || '',
        territory: processedUser.territoryIds || []
    });

    // Load related data based on the selected user
    loadRelatedData(processedUser);
}

/**
 * Load data related to the selected user
 * @param {Object} user - The selected user
 */
async function loadRelatedData(user) {
    if (!user.tenantId || !user.role) return;

    // Load superiors for non-NSM roles
    if (user.role !== 'NSM' && user.tenantId) {
        try {
            const availableSuperiors = await listPotentialSuperiors(user.role, user.tenantId);
            superiors.set(availableSuperiors || []);
        } catch (error) {
            console.error('Error fetching superiors:', error);
        }
    }

    // Load territories
    try {
        if (user.role === 'NSM') {
            const availableTerritories = await getCachedTerritories("COUNTRY", []);
            territories.set(availableTerritories || []);
        } else if (user.reportsTo) {
            await loadTerritoriesForUser(user);
        }
    } catch (error) {
        console.error('Error loading territories:', error);
    }
}

/**
 * Load territories for a user based on their superior
 * @param {Object} user - The user
 */
async function loadTerritoriesForUser(user) {
    const superiorsList = get(superiors);
    let superior = superiorsList.find(s => s._id === user.reportsTo);

    if (!superior) {
        try {
            const potentialSuperiors = await listPotentialSuperiors(user.role, user.tenantId);
            superiors.set(potentialSuperiors || []);
            superior = potentialSuperiors?.find(s => s._id === user.reportsTo);
        } catch (error) {
            console.error('Error fetching superior:', error);
            return;
        }
    }

    if (!superior?.territoryIds?.length) return;

    const territoryType = ROLE_TERRITORY_MAPPING[user.role];
    let availableTerritories;

    if (superior.role !== 'DIST') {
        availableTerritories = await getCachedTerritories(territoryType, superior.territoryIds);
    } else {
        availableTerritories = await getCachedTerritories(territoryType, null, superior.territoryIds);
    }

    territories.set(availableTerritories || []);
}

// ==================== MODAL CONTROL ====================

/**
 * Open a modal
 * @param {string} type - The modal type ('create', 'update', or 'delete')
 */
export function openModal(type) {
    modalState.update(state => ({ ...state, [type]: true }));
}

/**
 * Close a modal
 * @param {string} type - The modal type ('create', 'update', or 'delete')
 */
export function closeModal(type) {
    modalState.update(state => ({ ...state, [type]: false }));
}

/**
 * Reset all states
 */
export function reset() {
    selectedUser.set({ ...DEFAULT_USER });
    selectedValues.set({ tenant: '', role: '', superior: '', territory: [] });
    modalState.set({ create: false, update: false, delete: false });
    errorState.set({ hasError: false, message: '', context: '' });
}

// Convenience exports for modal operations
export const openCreateUserModal = () => openModal('create');
export const openUpdateUserModal = () => openModal('update');
export const openDeleteUserModal = () => openModal('delete');
export const closeCreateUserModal = () => closeModal('create');
export const closeUpdateUserModal = () => closeModal('update');
export const closeDeleteUserModal = () => closeModal('delete');