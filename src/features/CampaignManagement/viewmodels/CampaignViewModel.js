import { writable, get, derived } from 'svelte/store';
import fetchTenants from '../../TenantManagement/services/fetchTenants';
import listProductCategories from '../../ProductCategoryManagement/services/listProductCategories';
import listProducts from '../../ProductManagement/services/listProducts';
import createCampaign from '../services/createCampaign';
import deleteCampaign from '../services/deleteCampaign';
import updateCampaign from '../services/updateCampaign';
import fetchCampaigns from '../services/fetchCampaigns';
import { addToast } from '$lib/viewmodels/ToastViewModel';
// Tenant Selection
export const tenantId = writable('');
export const availableTenants = writable([]);

export const campaignList = writable([]);
export const selectedCampaign = writable({});
export const isCampaignLoading = writable(false);

export const loading = writable(false);
export const errors = writable({});

// Campaign schema state
export const name = writable('');
export const description = writable('');
export const startDate = writable('');
export const endDate = writable('');
export const status = writable('ACTIVE');


// Outlet selection
export const outletSelection = writable('channel');
export const outletChannel = writable('');
export const outletCategory = writable('');

// Product selection
export const productSelection = writable('categories');
export const productCategories = writable([]);
export const products = writable([]);
export const selectedProducts = writable([]);
export const selectedCategories = writable([]);


export const productSearchTerm = writable('');
export const categorySearchTerm = writable('');
export const selectedCategory = writable('');
export const showSelectedProductsOnly = writable(false);
export const modalStatus = writable({ create: false, update: false, delete: false });


// Scheme configuration - Removed redundant product selection
export const scheme = writable({
    type: 'DISCOUNT',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minQty: 1,
    bonusQty: 1,
    buyQuantity: 1,
    getQuantity: 1
});

// Available data (simulated API data)
export const availableProductCategories = writable([]);
export const availableProducts = writable([]);
export const availableChannels = writable([
    { label: "Select Channel", value: "" },
    { label: "Modern Trade", value: "modern_trade" },
    { label: "Institutional", value: "institutional" },
    { label: "General Trade", value: "general_trade" },
    { label: "E-commerce", value: "ecommerce" },
    { label: "Wholesale", value: "wholesale" }
]);
export const availableCategories = writable([
    { label: "Select Category", value: "" },
    { label: "Class A", value: "Class-A" },
    { label: "Class B", value: "Class-B" },
    { label: "Class C", value: "Class-C" },
    { label: "Large SMAT", value: "Large-SMAT" },
    { label: "Large WholeSale", value: "Large-WholeSale" },
    { label: "Small SMAT", value: "Small-SMAT" },
    { label: "Small WholeSale", value: "Small-WholeSale" },
    { label: "Suppliers", value: "Suppliers" }
]);

// Simplified product filtering that relies on existing product/category selection
export const filteredProducts = derived(
    [availableProducts, productSearchTerm, selectedCategory, products, showSelectedProductsOnly, productSelection, productCategories],
    ([$available, $search, $selCat, $prods, $only, $prodSelection, $prodCategories]) => {
        return $available.filter(item => {
            // Basic filtering by search term and category
            const matchesSearch = item.name.toLowerCase().includes($search.toLowerCase());
            const matchesCategory = !$selCat || item.category === $selCat;

            // Check if product should be visible based on selection mode
            let visibleByMode = true;

            if ($prodSelection === 'categories' && $prodCategories.length > 0) {
                // In category mode with categories selected, show only products from selected categories
                visibleByMode = $prodCategories.includes(item.category);
            } else if ($prodSelection === 'products' && $only) {
                // In product mode with "show selected only" flag, filter accordingly
                visibleByMode = $prods.includes(item._id);
            }

            return matchesSearch && matchesCategory && visibleByMode;
        });
    }
);

// Derived: filtered categories
export const filteredCategories = derived(
    [availableProductCategories, categorySearchTerm],
    ([$cats, $search]) =>
        $cats.filter(cat => cat.name.toLowerCase().includes($search.toLowerCase()))
);

export const handleFetchCampaigns = async (filters = {}) => {
    try {
        const response = await fetchCampaigns(filters);
        if (response.success) {
            console.log(response)
            campaignList.set(response.data);
        }
        else {
            throw new Error(response.message);
        }

    } catch (error) {
        addToast({ type: "error", message: error.message });
    }
}

export const handleDeleteCampaign = async (id) => {
    try {
        const response = await deleteCampaign(id);
        addToast({ type: "success", message: "Campaign deleted successfully" });
    } catch (error) {
        addToast({ type: "error", message: error.message });
    }
}

export const handleCreateCampaign = async (data) => {
    try {
        const response = await createCampaign(data);
        addToast({ type: "success", message: "Campaign created successfully" });
    } catch (error) {
        addToast({ type: "error", message: error.message });
    }
}

export const handleUpdateCampaign = async (id, data) => {
    try {
        const response = await updateCampaign(id, data);
        addToast({ type: "success", message: "Campaign updated successfully" });
    } catch (error) {
        addToast({ type: "error", message: error.message });
    }
}


export function updateModalStatus(key, value) {
    modalStatus.update(s => {
        s[key] = value;
        return s;
    });
}

// Utility functions
export function getCategoryName(categoryId) {
    const cats = get(availableProductCategories);
    const match = cats.find(c => c._id === categoryId);
    return match ? match.name : 'Unknown';
}

export function toggleProduct(productId) {
    products.update(list =>
        list.includes(productId)
            ? list.filter(id => id !== productId)
            : [...list, productId]
    );
}

export function toggleAllFilteredProducts(select) {
    const filtered = get(filteredProducts);
    products.update(list => {
        const ids = filtered.map(p => p._id);
        if (select) {
            const toAdd = ids.filter(id => !list.includes(id));
            return [...list, ...toAdd];
        } else {
            return list.filter(id => !ids.includes(id));
        }
    });
}

// Validation helpers
function validateScheme(s) {
    const errs = {};

    switch (s.type) {
        case 'DISCOUNT':
            if (!s.discountType) errs.discountType = 'Discount type is required';
            if (s.discountValue == null || s.discountValue <= 0)
                errs.discountValue = 'Valid discount value is required';
            break;
        case 'QUANTITY':
            if (s.minQty == null || s.minQty <= 0)
                errs.minQty = 'Valid minimum quantity is required';
            if (s.bonusQty == null || s.bonusQty <= 0)
                errs.bonusQty = 'Valid bonus quantity is required';
            break;
        case 'BOGO':
            // No product-specific validation needed here anymore
            break;
        case 'BUY_X_GET_Y':
            if (s.buyQuantity == null || s.buyQuantity <= 0)
                errs.buyQuantity = 'Valid buy quantity is required';
            if (s.getQuantity == null || s.getQuantity <= 0)
                errs.getQuantity = 'Valid get quantity is required';
            break;
    }
    return errs;
}

export function validateForm() {
    const e = {};
    const vals = {
        tenantId: get(tenantId),
        name: get(name),
        description: get(description),
        startDate: get(startDate),
        endDate: get(endDate),
        outletSelection: get(outletSelection),
        outletChannel: get(outletChannel),
        outletCategory: get(outletCategory),
        productSelection: get(productSelection),
        productCategories: get(productCategories),
        products: get(products),
        scheme: get(scheme)
    };

    if (!vals.tenantId) e.tenantId = 'Tenant is required';
    if (!vals.name) e.name = 'Campaign name is required';
    if (!vals.description) e.description = 'Description is required';

    if (vals.outletSelection === 'channel' && !vals.outletChannel)
        e.outletChannel = 'Outlet channel is required';
    if (vals.outletSelection === 'category' && !vals.outletCategory)
        e.outletCategory = 'Outlet category is required';

    if (vals.productSelection === 'categories' && vals.productCategories.length === 0)
        e.productCategories = 'At least one product category is required';
    if (vals.productSelection === 'products' && vals.products.length === 0)
        e.products = 'At least one product is required';

    if (!vals.startDate) e.startDate = 'Start date is required';
    if (!vals.endDate) e.endDate = 'End date is required';
    if (
        vals.startDate &&
        vals.endDate &&
        new Date(vals.startDate) >= new Date(vals.endDate)
    ) e.dateRange = 'End date must be after start date';

    Object.assign(e, validateScheme(vals.scheme));
    errors.set(e);
    return Object.keys(e).length === 0;
}

export async function submitCampaign() {
    if (!validateForm()) {
        addToast({ type: 'error', message: 'Please fix the errors' });
        console.log(get(errors))
        return false;
    }

    const vals = {
        tenantId: get(tenantId),
        name: get(name),
        description: get(description),
        startDate: new Date(get(startDate)),
        endDate: new Date(get(endDate)),
        status: get(status),
        outletSelection: get(outletSelection),
        outletChannel: get(outletChannel),
        outletCategory: get(outletCategory),
        productSelection: get(productSelection),
        productCategories: get(productCategories),
        products: get(products),
        scheme: get(scheme)
    };

    const campaignData = {
        tenantId: vals.tenantId,
        name: vals.name,
        description: vals.description,
        startDate: vals.startDate,
        endDate: vals.endDate,
        status: vals.status,
        scheme: { type: vals.scheme.type }
    };

    if (vals.outletSelection === 'channel') {
        campaignData.outletChannel = vals.outletChannel;
    } else {
        campaignData.outletCategory = vals.outletCategory;
    }

    if (vals.productSelection === 'categories') {
        campaignData.productCategories = vals.productCategories;
    } else {
        campaignData.products = vals.products;
    }

    switch (vals.scheme.type) {
        case 'DISCOUNT':
            campaignData.scheme.discountType = vals.scheme.discountType;
            campaignData.scheme.discountValue = vals.scheme.discountValue;
            break;
        case 'QUANTITY':
            campaignData.scheme.minQty = vals.scheme.minQty;
            campaignData.scheme.bonusQty = vals.scheme.bonusQty;
            break;
        case 'BUY_X_GET_Y':
            campaignData.scheme.buyQuantity = vals.scheme.buyQuantity;
            campaignData.scheme.getQuantity = vals.scheme.getQuantity;
            break;
    }

    try {
        loading.set(true);
        console.log('Campaign data:', campaignData);
        // Simulate API call
        await handleCreateCampaign(campaignData);

    } catch (err) {
        addToast({ type: 'error', message: 'Error creating campaign: ' + err.message });

    }
    finally {
        loading.set(false);
    }
}

export async function fetchAvailableTenants() {
    try {
        const results = await fetchTenants();
        availableTenants.set(results);
    }
    catch (error) {
        console.error("Error fetching tenants:", error);
        addToast({ type: "error", message: error.message });
    }
}

async function fetchProductCategories(id) {
    if (!id) {
        console.warn("No tenant ID provided to fetchProductCategories");
        return;
    }

    try {
        console.log("Fetching product categories for tenant:", id);
        const { data } = await listProductCategories({ tenantId: id });
        console.log("Received product categories:", data);
        availableProductCategories.set(data || []);
    } catch (error) {
        console.error("Error fetching product categories:", error);
        availableProductCategories.set([]);
        addToast({ type: "error", message: error.message || "Failed to fetch product categories" });
    }
}

async function fetchProducts(id) {
    if (!id) {
        console.warn("No tenant ID provided to fetchProducts");
        return;
    }

    try {
        console.log("Fetching products for tenant:", id);
        const { data } = await listProducts({ tenantId: id });
        console.log("Received products:", data);
        availableProducts.set(data || []);
    } catch (error) {
        console.error("Error fetching products:", error);
        availableProducts.set([]);
        addToast({ type: "error", message: error.message || "Failed to fetch products" });
    }
}

export function handleTenantChange() {
    console.log("Tenant changed to ", get(tenantId))
    const currentTenantId = get(tenantId);

    if (!currentTenantId) {
        console.log("No tenant selected, skipping data load");
        return;
    }

    // Clear previous selections
    selectedCategories.set([]);
    selectedProducts.set([]);
    productCategories.set([]);
    products.set([]);

    // Load data for this tenant
    console.log("Loading data for tenant:", currentTenantId);
    fetchProductCategories(currentTenantId);
    fetchProducts(currentTenantId);
}

// Load initial tenants
export async function loadInitialData() {
    loading.set(true);
    await fetchAvailableTenants();
    loading.set(false);
}

export function reset() {
    name.set('');
    description.set('');
    startDate.set('');
    endDate.set('');
    status.set('ACTIVE');
    outletSelection.set('channel');
    outletChannel.set('');
    outletCategory.set('');
    productSelection.set('categories');
    productCategories.set([]);
    products.set([]);

    // Reset scheme with default values but without product-specific fields
    scheme.set({
        type: 'DISCOUNT',
        discountType: 'PERCENTAGE',
        discountValue: 10,
        minQty: 1,
        bonusQty: 1,
        buyQuantity: 1,
        getQuantity: 1
    });
}

// Simplified cleanup function
export function cleanup() {
    scheme.set({
        type: 'DISCOUNT',
        discountType: 'PERCENTAGE',
        discountValue: 10,
        minQty: 1,
        bonusQty: 1,
        buyQuantity: 1,
        getQuantity: 1
    });
}