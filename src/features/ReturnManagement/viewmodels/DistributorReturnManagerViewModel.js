import { writable } from "svelte/store";
import { get } from "svelte/store";
import { addToast } from "$lib/viewmodels/ToastViewModel";

import getDistributorInvoiceByCode from "../../InvoiceManagement/services/getDistributorInvoiceByCode";
import createDistributorReturn from "../services/createDistributorReturn";
import listDistributorReturn from "../services/listDistributorReturn";
import listSupplier from "../../SupplierManagement/services/listSupplier";
import fetchTenants from "../../TenantManagement/services/fetchTenants";


export const isReturnsLoading = writable(false);
export const isOperationOngoing = writable(false);
export const returns = writable([]);
export const suppliers = writable([]);
export const tenants = writable([]);
export const selectedReturn = writable(null);
export const selectedInvoiceCode = writable('');
export const selectedInvoice = writable(null);
export const modalStatus = writable({ create: false, view: false, delete: false });
export const returnFilters = writable({});
export const returnFiltersForm = writable({});
export const distributorInvoice = writable({});
export const paginationData = writable({ currentPage: 1, totalPages: 1, totalCount: 1 });

export const isProductSelectionEnabled = writable(false);



export async function fetchDistributorInvoiceByCode(invoiceCode) {
    try {
        const distributorInvoice = await getDistributorInvoiceByCode(invoiceCode);
        console.log(distributorInvoice)
        selectedInvoice.set(distributorInvoice);
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error(error);
    }
}


export async function handleCreateDistributorReturn(returnsData) {
    try {
        isOperationOngoing.set(true);
        const distributorReturn = await createDistributorReturn(returnsData);
        addToast({ type: "success", message: "Distributor return created successfully" });
        reset();

    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error(error);
    }
    finally {
        isOperationOngoing.set(false);
    }
}

export async function listFilteredReturns(filters = {}) {
    try {
        isReturnsLoading.set(true);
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
        const distributorReturns = await listDistributorReturn(requestParams);
        console.log(distributorReturns)
        returns.set(distributorReturns.data);
        paginationData.set(distributorReturns.paginationData);
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error(error);
    }
    finally {
        isReturnsLoading.set(false);
    }
}

export async function fetchSuppliersForDistributorReturn() {
    try {
        const suppliersList = await listSupplier({});
        suppliers.set(suppliersList);
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error fetching suppliers:", error);
    }
}

export async function fetchTenantsForDistributorReturn() {
    try {
        const tenantsList = await fetchTenants({});
        tenants.set(tenantsList);
    } catch (error) {
        addToast({ type: "error", message: error.message });
        console.error("Error fetching tenants:", error);
    }
}


export function setSelectedReturn(returnData) {
    selectedReturn.set(returnData);
}

export function updateModalStatus(key, value) {
    modalStatus.set({ ...get(modalStatus), [key]: value });
}

export function handleFilterChange(key, value) {
    if (value === "" || value === null || value === undefined ||
        (Array.isArray(value) && value.length === 0)) {
        console.log("Filter is empty");
        returnFilters.update(filters => {
            const updatedFilters = { ...filters };
            delete updatedFilters[key]; // Properly remove the key
            return updatedFilters;
        });
        return;
    }
    returnFilters.set({ ...get(returnFilters), [key]: value });
}

export function resetDistributorReturnModals() {
    modalStatus.set({ create: false, view: false, delete: false });
}

export function reset() {
    resetDistributorReturnModals();
    selectedReturn.set({});
    distributorInvoice.set({});
}


export function clearFilters() {
    returnFilters.set({});
    returnFiltersForm.set({});
    return listFilteredReturns();
}

export function applyFilters() {
    return listFilteredReturns(get(returnFilters));
}