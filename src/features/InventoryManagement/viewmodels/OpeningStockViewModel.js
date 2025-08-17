import { writable, get } from "svelte/store";
import createOpeningStock from "../services/createOpeningStock";
import fetchTenants from "../../TenantManagement/services/fetchTenants";
import listSupplier from "../../SupplierManagement/services/listSupplier";
import fetchUsers from "../../UserManagement/services/fetchUsers";
import listProducts from "../../ProductManagement/services/listProducts";

export const isOperationOngoing = writable(false);
export const tenants = writable([]);
export const selectedTenant = writable(null);  // Track selected tenant

export const distributors = writable([]);
export const selectedDistributor = writable(null); // Track selected distributor

export const suppliers = writable([]);

export const products = writable([]);

// Fetch tenants initially
export async function fetchTenantsForOpeningStock() {
    try {
        const tenantData = await fetchTenants();
        tenants.set(tenantData);
    } catch (error) {
        console.error("Error fetching tenants:", error);
    }
}

export async function fetchSuppliersForOpeningStock() {
    try {
        const supplierData = await listSupplier();
        suppliers.set(supplierData);
    } catch (error) {
        console.error("Error fetching suppliers:", error);
    }
}

// Fetch distributors based on selected tenant
export async function fetchDistributorsForOpeningStock(tenantId) {

    if (!tenantId) {
        distributors.set([]); // Clear distributors if no tenant is selected
        return;
    }

    try {
        const distributorData = await fetchUsers({
            tenantId,
            role: "DIST"
        });
        console.log("Distributors: ", distributorData)
        distributors.set(distributorData);
    } catch (error) {
        console.error("Error fetching distributors:", error);
    }
}

// Fetch products based on selected distributor
export async function fetchProductsForOpeningStock(tenantId) {
    if (!tenantId) {
        products.set([]); // Clear products if no distributor is selected
        return;
    }

    try {
        const productData = await listProducts({
            tenantId
        });
        console.log("Products: ", productData)
        products.set(productData.data);
    } catch (error) {
        console.error("Error fetching products:", error);
    }
}

export async function handleCreateOpeningStock(data) {
    try {
        isOperationOngoing.set(true);
        const response = await createOpeningStock(data);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error creating opening stock:', error);
        throw error;
    } finally {
        isOperationOngoing.set(false);
    }
}
