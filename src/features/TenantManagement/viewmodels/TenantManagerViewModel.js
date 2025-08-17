import { writable, get } from "svelte/store";
import fetchTenants from "../services/fetchTenants";
import { addToast } from "$lib/viewmodels/ToastViewModel";
import updateTenant from "../services/updateTenant";
import deleteTenant from "../services/deleteTenant";
import createTenant from "../services/createTenant";

export const isTenantsLoading = writable(false);
export const tenants = writable([]);
export const selectedTenant = writable({ _id: "", name: "", status: "" });
export const isCreateTenantModalOpen = writable(false);
export const isUpdateTenantModalOpen = writable(false);
export const isDeleteTenantModalOpen = writable(false);

export async function listTenants() {
    isTenantsLoading.set(true);
    try {
        const tenantsList = await fetchTenants();
        console.log(tenantsList)
        tenants.set(tenantsList);
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error fetching tenants:", error);
    } finally {
        isTenantsLoading.set(false);
    }
}

export function setSelectedTenant(tenant) {
    selectedTenant.set(tenant);
}

export async function handleCreateTenant(tenant) {
    try {

        const newTenant = await createTenant(tenant);
        await listTenants();
        addToast({ type: "success", message: "Tenant created successfully" });
    } catch (error) {
        console.error("Error creating tenant:", error);
        addToast({ type: "error", message: error.message });
    } finally {
        reset();
    }
}

export async function handleDeleteTenant() {
    try {
        const tenantId = get(selectedTenant)._id;
        await deleteTenant(get(selectedTenant));
        tenants.update(current => current.filter(t => t._id !== tenantId)); // Remove from the list directly
        addToast({ type: "success", message: "Tenant deleted successfully" });
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error deleting tenant:", error);
    } finally {
        reset();
    }
}

export async function handleUpdateTenant(tenant) {
    try {
        
        await updateTenant(tenant);
        await listTenants();
        addToast({ type: "success", message: "Tenant updated successfully" });
    } catch (error) {
        console.error("Error updating tenant:", error);
        addToast({ type: "error", message: error.message });
    } finally {
        reset();
    }
}

export function openCreateTenantModal() {
    isCreateTenantModalOpen.set(true);
}

export function closeCreateTenantModal() {
    isCreateTenantModalOpen.set(false);
}

export function openUpdateTenantModal() {
    isUpdateTenantModalOpen.set(true);
}

export function closeUpdateTenantModal() {
    isUpdateTenantModalOpen.set(false);
}

export function openDeleteTenantModal() {
    isDeleteTenantModalOpen.set(true);
}

export function closeDeleteTenantModal() {
    isDeleteTenantModalOpen.set(false);
}

export function reset() {
    selectedTenant.set({ _id: "", name: "", status: "" });
    closeCreateTenantModal();
    closeUpdateTenantModal();
    closeDeleteTenantModal();
}

export function resetSelectedTenant() {
    selectedTenant.set({ _id: "", name: "", status: "" });
}
