import { writable, get } from "svelte/store";
import createSupplier from "../services/createSupplier";
import updateSupplier from "../services/updateSupplier";
import deleteSupplier from "../services/deleteSupplier";
import listSupplier from "../services/listSupplier";
import { addToast } from "$lib/viewmodels/ToastViewModel";

export const isSuppliersLoading = writable(false);
export const isOperationOngoing = writable(false);
export const suppliers = writable([]);
export const selectedSupplier = writable({});
export const modalStatus = writable({ create: false, update: false, delete: false });
export const supplierFilters = writable({});
export const supplierFiltersForm = writable({});


export function setSelectedSupplier(supplier) {
    selectedSupplier.set(supplier);
}

export function reset() {
    selectedSupplier.set({ _id: "", name: "", status: "" });
    modalStatus.set({ create: false, update: false, delete: false });
}

export function closeCreateSupplierModal() {
    modalStatus.update((modalStatus) => ({ ...modalStatus, create: false }));
}

export function closeUpdateSupplierModal() {
    modalStatus.update((modalStatus) => ({ ...modalStatus, update: false }));
}

export function closeDeleteSupplierModal() {
    modalStatus.update((modalStatus) => ({ ...modalStatus, delete: false }));
}

export function updateModalStatus(key, value) {
    modalStatus.set({ ...get(modalStatus), [key]: value });
}

export function handleFilterChange(key, value) {
    if (value === "" || value === null || value === undefined ||
        (Array.isArray(value) && value.length === 0)) {
        console.log("Filter is empty");
        supplierFilters.update(filters => {
            const updatedFilters = { ...filters };
            delete updatedFilters[key]; // Properly remove the key
            return updatedFilters;
        });
        return;
    }
    supplierFilters.set({ ...get(supplierFilters), [key]: value });
}


export async function handleCreateSupplier(supplier) {
    try {
        isOperationOngoing.set(true);
        const result = await createSupplier(supplier);
        addToast({ type: "success", message: "Supplier created successfully" });
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error('Error creating supplier:', error);

    }
    finally {
        reset()
        listFilteredSuppliers();
        isOperationOngoing.set(false);
    }
}

export async function handleUpdateSupplier(supplier) {
    try {
        isOperationOngoing.set(true);
        const result = await updateSupplier(supplier);
        addToast({ type: "success", message: "Supplier updated successfully" });
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error('Error updating supplier:', error);
    }
    finally {
        isOperationOngoing.set(false);
        reset();
        listFilteredSuppliers();
    }
}

export async function handleDeleteSupplier(supplier) {
    try {
        isOperationOngoing.set(true);
        const result = await deleteSupplier(supplier._id);
        addToast({ type: "success", message: "Supplier deleted successfully" });
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error('Error deleting supplier:', error);
    }
    finally {
        isOperationOngoing.set(false);
        reset();
        listFilteredSuppliers();F
    }
}

export async function listFilteredSuppliers(filters = {}) {
    isSuppliersLoading.set(true);
    try {
        const suppliersList = await listSupplier(filters);
        console.log("Suppliers list ", suppliersList);
        suppliers.set(suppliersList);
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error fetching suppliers:", error);
    } finally {
        isSuppliersLoading.set(false);
    }
}

export function resetFilters() {
    supplierFiltersForm.set({ name: "", status: "" });
    supplierFilters.set({ name: "", status: "" });
}

export function applyFilters() {
    listSuppliers(get(supplierFilters));
}



