import { writable, get } from "svelte/store";
import createProduct from "../services/createProduct";
import fetchTenants from "../../TenantManagement/services/fetchTenants";
import updateProduct from "../services/updateProduct";
import deleteProduct from "../services/deleteProduct";
import listProducts from "../services/listProducts";
import listProductCategories from "../../ProductCategoryManagement/services/listProductCategories";
import { addToast } from "$lib/viewmodels/ToastViewModel";

export const isProductsLoading = writable(false);
export const isOperationOngoing = writable(false);
export const products = writable([]);
export const productCategories = writable([]);
export const filteredProductCategories = writable([]);
export const tenants = writable([]);
export const selectedProduct = writable({});
export const modalStatus = writable({ create: false, update: false, delete: false });
export const productFilters = writable({});
export const productFiltersForm = writable({});
export const isCategorySelectionEnabled = writable(false);
export const paginationData = writable({});


export function reset() {
    selectedProduct.set({});
    modalStatus.set({ create: false, update: false, delete: false });
}

export function setSelectedProduct(product) {
    selectedProduct.set(product);
}
export async function fetchTenantsForProductForm() {
    try {
        const response = await fetchTenants();
        
        tenants.set(response);
    }
    catch (error) {
        addToast({ type: "error", message: "Could not fetch tanants for Product Form" });
        console.error('Error listing tenants:', error);
    }
}

export async function fetchFilteredProducts(filters = {}) {
    try {
        isProductsLoading.set(true);
        const result = await listProducts(filters);
        products.set(result.data);
        paginationData.set({
            currentPage: result.pagination.currentPage || 1,
            totalPages: result.pagination.totalPages,
            totalCount: result.pagination.totalCount
        });
    }
    catch (error) {
        addToast({ type: "error", message: error.message });
        console.error('Error listing products:', error);
    }
    finally {
        isProductsLoading.set(false);
    }
}

export function closeCreateProductModal() {
    modalStatus.update((modalStatus) => ({ ...modalStatus, create: false }));
}

export function closeUpdateProductModal() {
    modalStatus.update((modalStatus) => ({ ...modalStatus, update: false }));
}

export function closeDeleteProductModal() {
    modalStatus.update((modalStatus) => ({ ...modalStatus, delete: false }));
}

export function updateModalStatus(key, value) {
    modalStatus.set({ ...get(modalStatus), [key]: value });
}

export function handleFilterChange(key, value) {
    if (value === "" || value === null || value === undefined ||
        (Array.isArray(value) && value.length === 0)) {
        console.log("Filter is empty");
        productFilters.update(filters => {
            const updatedFilters = { ...filters };
            delete updatedFilters[key]; // Properly remove the key
            return updatedFilters;
        });
        return;
    }
    productFilters.set({ ...get(productFilters), [key]: value });
}

export async function handleCreateProduct(product) {
    isOperationOngoing.set(true);
    try {
        await createProduct(product);
        addToast({ type: "success", message: "Product created successfully" });
    }
    catch (error) {
        addToast({ type: "error", message: "Could not create Product" });
        console.error('Error creating product:', error);
    }
    finally {
        reset();
        fetchFilteredProducts();
        isOperationOngoing.set(false);
    }

}


export async function handleUpdateProduct(product) {
    isOperationOngoing.set(true);
    try {
        console.log("Product to update ", product)
        await updateProduct(product);
        addToast({ type: "success", message: "Product updated successfully" });
    }
    catch (error) {
        addToast({ type: "error", message: "Could not update Product" });
        console.error('Error updating product:', error);
    }
    finally {
        reset();
        fetchFilteredProducts();
        isOperationOngoing.set(false);
    }
}

export async function handleDeleteProduct(product) {
    isOperationOngoing.set(true);
    try {
        await deleteProduct(product);
        addToast({ type: "success", message: "Product deleted successfully" });
    }
    catch (error) {
        addToast({ type: "error", message: "Could not delete Product" });
        console.error('Error deleting product:', error);
    }
    finally {
        reset();
        fetchFilteredProducts();
        isOperationOngoing.set(false);
    }
}

export async function fetchProductCategories(filters = {}) {
    try {
        const response = await listProductCategories(filters);
        productCategories.set(response.data);
    }
    catch (error) {
        addToast({ type: "error", message: "Could not fetch product categories for Product Form" });
        console.error('Error listing product categories:', error);
    }
}

export async function fetchProductCategoriesForProductForm(filters = {}) {
    try {
        const response = await listProductCategories(filters);
        filteredProductCategories.set(response);
    }
    catch (error) {
        addToast({ type: "error", message: "Could not fetch product categories for Product Form" });
        console.error('Error listing product categories:', error);
    }
}


export async function handleTenantChange(event) {
    const tenantId = event.target.value;
    console.log("Tenant changed ", tenantId);
    await fetchProductCategoriesForProductForm({ tenantId });
    isCategorySelectionEnabled.set(true);

}


export function clearFilters() {
    productFilters.set({}); // Clear product filters
    productFiltersForm.set({}); // Clear product form filters
    return fetchFilteredProducts(); // Fetch filtered products
}

export function applyFilters() {
    return fetchFilteredProducts(get(productFilters)); // Fetch filtered products
}
