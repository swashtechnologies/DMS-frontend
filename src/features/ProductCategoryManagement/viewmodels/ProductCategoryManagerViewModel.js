import { writable, get } from "svelte/store";
import { addToast } from "$lib/viewmodels/ToastViewModel";

import createProductCategory from "../services/createProductCategory";
import deleteProductCategory from "../services/deleteProductCategory";
import listProductCategories from "../services/listProductCategories";
import updateProductCategory from "../services/updateProductCategory";
import fetchTenants from "../../TenantManagement/services/fetchTenants";


export const isProductCategoriesLoading = writable(false);
export const isOperationOngoing = writable(false);
export const productCategories = writable([]);
export const filteredProductCategories = writable([]);
export const selectedProductCategory = writable({});
export const modalStatus = writable({ create: false, update: false, delete: false });
export const productCategoryFilters = writable({});
export const productCategoryFiltersForm = writable({});
export const tenants = writable([]);
export const paginationData = writable({});

export async function fetchTenantsForProductCategory() {
    try {
        const result = await fetchTenants();
        tenants.set(result);
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error('Error listing tenants:', error);
    }

}

export async function fetchProductCategories() {
    try {
        const result = await listProductCategories();
        console.log(result)
        productCategories.set(result.data);
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error('Error listing product categories:', error);
    }
}


export async function fetchFilteredProductCategories(filters = {}) {
    try {
        isProductCategoriesLoading.set(true);
        const result = await listProductCategories(filters);
        filteredProductCategories.set(result.data);
        paginationData.set({
            currentPage: result.pagination.currentPage || 1,
            totalPages: result.pagination.totalPages,
            totalCount: result.pagination.totalCount
        });

    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error('Error listing product categories:', error);
    }
    finally {
        isProductCategoriesLoading.set(false);
    }
}

export function reset() {
    selectedProductCategory.set({ _id: "", name: "", status: "" });
    modalStatus.set({ create: false, update: false, delete: false });
}

export function closeDeleteProductCategoryModal() {
    modalStatus.update((modalStatus) => ({ ...modalStatus, delete: false }));
}

export function closeUpdateProductCategoryModal() {
    modalStatus.update((modalStatus) => ({ ...modalStatus, update: false }));
}

export function closeCreateProductCategoryModal() {
    modalStatus.update((modalStatus) => ({ ...modalStatus, create: false }));
}

export function handleFilterChange(name, value) {
    productCategoryFilters.update(filters => {
        const updatedFilters = { ...filters };

        if (value === "" || value === null || value === undefined ||
            (Array.isArray(value) && value.length === 0)) {
            console.log("Filter is empty");
            delete updatedFilters[name]; // Properly remove the key
        } else {
            updatedFilters[name] = value; // Add/update filter value
        }

        return updatedFilters;
    });
}


export function updateModalStatus(key, value) {
    modalStatus.set({ ...get(modalStatus), [key]: value });
}

export async function handleCreateProductCategory(productCategory) {
    try {
        isOperationOngoing.set(true);
        const result = await createProductCategory(productCategory);

        addToast({ type: "success", message: "Product Category created successfully" });
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error('Error creating product category:', error);
    }
    finally {
        isOperationOngoing.set(false);
        reset();
        fetchFilteredProductCategories();
    }

}

export async function handleUpdateProductCategory(productCategory) {
    try {
        isOperationOngoing.set(true);
        const result = await updateProductCategory(productCategory);

        addToast({ type: "success", message: "Product Category updated successfully" });
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error('Error updating product category:', error);
    }

    finally {
        isOperationOngoing.set(false);
        reset();
        fetchFilteredProductCategories();
    }
}

export async function handleDeleteProductCategory(productCategory) {
    try {
        isOperationOngoing.set(true);
        const result = await deleteProductCategory(productCategory);
        addToast({ type: "success", message: "Product Category deleted successfully" });
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error('Error deleting product category:', error);
    }
    finally {
        isOperationOngoing.set(false);
        reset();
        fetchFilteredProductCategories();
    }
}

export function setSelectedProductCategory(productCategory) {
    selectedProductCategory.set(productCategory);
}

export function clearFilters() {
    productCategoryFiltersForm.set({});
    productCategoryFilters.set({});
}

export function applyFilters() {
    try {
        fetchFilteredProductCategories(get(productCategoryFilters));
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error('Error applying filters:', error);
    }

}

