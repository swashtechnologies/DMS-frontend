import { writable, get } from "svelte/store";
import { addToast } from "$lib/viewmodels/ToastViewModel";
import { userStore } from "$lib/viewmodels/ProfileViewModel";

import createDistributorInvoice from "../services/createDistributorInvoice";
import listDistributorInvoice from "../services/listDistributorInvoice";
import deleteDistributorInvoice from "../services/deleteDistributorInvoice";
import listSupplier from "../../SupplierManagement/services/listSupplier";
import fetchTenants from "../../TenantManagement/services/fetchTenants";
import fetchUsers from "../../UserManagement/services/fetchUsers";
import listProducts from "../../ProductManagement/services/listProducts";

// Stores
export const tenants = writable([]);
export const suppliers = writable([]);
export const distributors = writable([]);
export const products = writable([]);
export const distributorInvoices = writable([]);
export const distributorInvoiceFilters = writable(
    get(userStore).role === "ADMIN" ? {} : { tenantId: get(userStore).tenantId, distributorId: get(userStore)._id }
);
export const distributorInvoiceFiltersForm = writable({});
export const isDistributorInvoicesLoading = writable(false);
export const isOperationOngoing = writable(false);
export const modalStatus = writable({ create: false, view: false, delete: false });
export const isDistributorSelectionEnabled = writable(false);
export const isProductSelectionEnabled = writable(false);
export const paginationData = writable({});
export const selectedDistributorInvoice = writable({});
export const isDistributorsSelectionEnabled = writable(false);

// Update modal status
export function updateModalStatus(key, value) {
    modalStatus.update(status => ({ ...status, [key]: value }));
}

export function setSelectedDistributorInvoice(distributorInvoice) {
    selectedDistributorInvoice.set(distributorInvoice);
}
// Fetch tenants
export async function fetchTenantsForDistributorInvoice() {
    try {
        const result = await fetchTenants();
        tenants.set(result || []);
    } catch (error) {
        console.error("Error listing tenants:", error);
        addToast({ type: "error", message: error.message });
    }
}

// Fetch suppliers
export async function fetchSuppliersForDistributorInvoice(filters = {}) {
    try {
        const result = await listSupplier(filters);
        suppliers.set(result || []);
    } catch (error) {
        console.error("Error listing suppliers:", error);
        addToast({ type: "error", message: error.message });
    }
}

// Fetch distributors for a selected tenant
export async function fetchDistributorsForDistributorInvoice(tenantId) {
    try {
        const result = await fetchUsers({ tenantId, role: "DIST" });
        distributors.set(Array.isArray(result) ? result : []);
    } catch (error) {
        console.error("Error listing distributors:", error);
        addToast({ type: "error", message: error.message });
    }
}

// Fetch products for a selected tenant
export async function fetchProductsForDistributorInvoice(tenantId) {
    try {
        const result = await listProducts({ tenantId });
        products.set(result?.data || []);
    } catch (error) {
        console.error("Could not fetch products for tenant:", error);
        addToast({ type: "error", message: "Could not fetch products for tenant" });
    }
}

// Fetch distributor invoices with filters
export async function fetchDistributorInvoices(filters = {}) {
    try {
        isDistributorInvoicesLoading.set(true);

        const {
            distributorSearch,
            invoiceNumberSearch,
            tenantId,
            startDate,
            endDate,
            page,
            limit
        } = filters;
        const priorityKeys = ["distId", "stlId", "asmId", "rsmId", "nsmId"];
        const selectedKey = priorityKeys.find((key) => filters[key]);
        const requestParams = {
            tenantId,
            distributorSearch,
            invoiceNumberSearch,
            startDate,
            endDate,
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
        const result = await listDistributorInvoice(requestParams);
        console.log(result)
        distributorInvoices.set(result?.data || []);

        paginationData.set({
            currentPage: result?.pagination?.currentPage || 1,
            totalPages: result?.pagination?.totalPages || "N/A",
            totalCount: result?.pagination?.totalCount || 0
        });
    } catch (error) {
        console.error("Error listing distributor invoices:", error);
        addToast({ type: "error", message: error.message });
    } finally {
        isDistributorInvoicesLoading.set(false);
    }
}

// Handle deleting a distributor invoice
export async function handleDeleteDistributorInvoice(distributorInvoice) {
    try {
        isOperationOngoing.set(true);
        await deleteDistributorInvoice(distributorInvoice);
        addToast({ type: "success", message: "Distributor invoice deleted successfully" });
        reset();
        await fetchDistributorInvoices();
    } catch (error) {
        console.error("Error deleting distributor invoice:", error);
        addToast({ type: "error", message: error.message });
    } finally {
        isOperationOngoing.set(false);
    }
}

// Handle tenant selection change
export function handleTenantChange(event) {
    const tenantId = event.target.value;
    console.log("Tenant changed:", tenantId);

    if (tenantId) {
        isProductSelectionEnabled.set(true);
        isDistributorSelectionEnabled.set(true);
        fetchDistributorsForDistributorInvoice(tenantId);
        fetchProductsForDistributorInvoice(tenantId);
    } else {
        isProductSelectionEnabled.set(false);
        isDistributorSelectionEnabled.set(false);
        distributors.set([]);
        products.set([]);
    }
}

// Handle creating a distributor invoice
export async function handleCreateDistributorInvoice(invoiceData) {
    try {
        await createDistributorInvoice(invoiceData);
        addToast({ type: "success", message: "Successfully created Distributor Invoice" });
        await fetchDistributorInvoices();
        resetDistributorInvoiceModals();

    } catch (error) {
        console.error("Could not create Distributor Invoice:", error);
        addToast({ type: "error", message: "Could not create Distributor Invoice" });
    }
}

// Reset modal states
export function resetDistributorInvoiceModals() {
    modalStatus.set({ create: false, view: false, delete: false });
}

// Clear filters
export function clearFilters() {
    distributorInvoiceFilters.set({});
    distributorInvoiceFiltersForm.set({});
    return fetchDistributorInvoices();
}

// Apply current filters
export async function applyFilters() {
    return fetchDistributorInvoices(get(distributorInvoiceFilters));
}

// Handle filter change
export function handleFilterChange(key, value) {
    distributorInvoiceFilters.update(filters => {
        const updatedFilters = { ...filters };

        if (value === "" || value === null || value === undefined || (Array.isArray(value) && value.length === 0)) {
            delete updatedFilters[key]; // Properly remove empty filters
        } else {
            updatedFilters[key] = value;
        }

        return updatedFilters;
    });
}

// 🧮 Calculation Functions 🧮
export function calculateItemTotal(item) {
    return (item?.price || 0) * (item?.quantity || 0);
}

export function calculateSubtotal(formData) {
    return formData?.invoicedItems?.reduce((total, item) => total + calculateItemTotal(item), 0) || 0;
}

export function calculateDiscount(formData) {
    const subtotal = calculateSubtotal(formData);
    if (!formData?.discountValue || subtotal === 0) return 0;

    if (formData.discountType === "percentage") {
        const percentage = Math.min(Math.max(0, formData.discountValue), 100);
        return subtotal * (percentage / 100);
    } else {
        return Math.min(formData.discountValue, subtotal);
    }
}

export function calculateTaxableAmount(formData) {
    return Math.max(0, calculateSubtotal(formData) - calculateDiscount(formData));
}

export function calculateVAT(formData, vatRate = 13) {
    const taxableAmount = calculateTaxableAmount(formData);
    return taxableAmount * (vatRate && !isNaN(vatRate) ? vatRate / 100 : 0);
}

export function calculateTotal(formData) {
    return calculateTaxableAmount(formData) + calculateVAT(formData);
}
