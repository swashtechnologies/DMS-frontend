import { writable, get, derived } from 'svelte/store';
import fetchTenants from '../../TenantManagement/services/fetchTenants';
import listProductCategories from '../../ProductCategoryManagement/services/listProductCategories';
import listProducts from '../../ProductManagement/services/listProducts';
import { addToast } from '$lib/viewmodels/ToastViewModel';

export const schemeList = writable([]);
export const selectedScheme = writable({});
export const isSchemeLoading = writable(false);

// Tenant Selection
export const tenantId = writable('');
export const availableTenants = writable([]);

export const loading = writable(false);
export const errors = writable({});

// Campaign schema state
export const name = writable('');
export const description = writable('');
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

// Scheme configuration
export const scheme = writable({
    type: 'DISCOUNT',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    product: null,
    minQty: 1,
    bonusQty: 1,
    bogoProduct: null,
    buyProduct: null,
    buyQuantity: 1,
    getProduct: null,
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

export const filteredProducts = derived(
    [availableProducts, productSearchTerm, selectedCategory, products, showSelectedProductsOnly],
    ([$available, $search, $selCat, $prods, $only]) =>
        $available.filter(item => {
            const matchesSearch = item.name.toLowerCase().includes($search.toLowerCase());
            const matchesCategory = !$selCat || item.category === $selCat;
            const includeInList = !$only || $prods.includes(item._id);
            return matchesSearch && matchesCategory && includeInList;
        })
);

// Derived: filtered categories
export const filteredCategories = derived(
    [availableProductCategories, categorySearchTerm],
    ([$cats, $search]) =>
        $cats.filter(cat => cat.name.toLowerCase().includes($search.toLowerCase()))
);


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
            if (!s.product) errs.schemeProduct = 'Product is required';
            if (s.minQty == null || s.minQty <= 0)
                errs.minQty = 'Valid minimum quantity is required';
            if (s.bonusQty == null || s.bonusQty <= 0)
                errs.bonusQty = 'Valid bonus quantity is required';
            break;
        case 'BOGO':
            if (!s.bogoProduct) errs.bogoProduct = 'BOGO product is required';
            break;
        case 'BUY_X_GET_Y':
            if (!s.buyProduct) errs.buyProduct = 'Buy product is required';
            if (s.buyQuantity == null || s.buyQuantity <= 0)
                errs.buyQuantity = 'Valid buy quantity is required';
            if (!s.getProduct) errs.getProduct = 'Get product is required';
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
        outletSelection: get(outletSelection),
        outletChannel: get(outletChannel),
        outletCategory: get(outletCategory),
        productSelection: get(productSelection),
        productCategories: get(productCategories),
        products: get(products),
        scheme: get(scheme)
    };
    // Add this to the top of the validateForm function
    if (!vals.tenantId) errors.tenantId = 'Tenant is required';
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



    Object.assign(e, validateScheme(vals.scheme));
    errors.set(e);
    return Object.keys(e).length === 0;
}

export async function submitCampaign() {
    if (!validateForm()) {
        addToast({ type: 'error', message: 'Please fix the errors' });
        return false;
    }

    const vals = {
        tenantId: get(tenantId),
        name: get(name),
        description: get(description),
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
        name: vals.name,
        description: vals.description,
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
            campaignData.scheme.product = vals.scheme.product;
            campaignData.scheme.minQty = vals.scheme.minQty;
            campaignData.scheme.bonusQty = vals.scheme.bonusQty;
            break;
        case 'BOGO':
            campaignData.scheme.bogoProduct = vals.scheme.bogoProduct;
            break;
        case 'BUY_X_GET_Y':
            campaignData.scheme.buyProduct = vals.scheme.buyProduct;
            campaignData.scheme.buyQuantity = vals.scheme.buyQuantity;
            campaignData.scheme.getProduct = vals.scheme.getProduct;
            campaignData.scheme.getQuantity = vals.scheme.getQuantity;
            break;
    }

    try {
        loading.set(true);
        console.log('Campaign data:', campaignData);
        // Simulate API call
        await new Promise(res => setTimeout(res, 1000));
        alert('Campaign Created Successfully!');
        loading.set(false);
        return true;
    } catch (err) {
        alert('Error creating campaign: ' + err.message);
        loading.set(false);
        return false;
    }
}

async function fetchAvailableTenants() {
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
    try {
        const { data } = await listProductCategories({ tenantId: id });
        availableProductCategories.set(data);
    } catch (error) {
        console.error("Error fetching product categories:", error);
        addToast({ type: "error", message: error.message });
    }
}

async function fetchProducts(id) {
    try {
        const { data } = await listProducts({ tenantId: id });
        availableProducts.set(data);
    } catch (error) {
        console.error("Error fetching products:", error);
        addToast({ type: "error", message: error.message });
    }
}

export function handleTenantChange() {
    console.log("Tenant changed to ", get(tenantId))
    // Clear previous selections
    selectedCategories.set([]);
    selectedProducts.set([]);
    // Load data for this tenant
    fetchProductCategories(get(tenantId));
    fetchProducts(get(tenantId));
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
    status.set('');
    outletSelection.set('');
    outletChannel.set('');
    outletCategory.set('');
    productSelection.set('');
    productCategories.set([]);
    products.set([]);
}

