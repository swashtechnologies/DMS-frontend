<script>
	import { onMount } from 'svelte';
	import { writable } from 'svelte/store';
	import { createEventDispatcher } from 'svelte';
	import fetchUsers from '../../UserManagement/services/fetchUsers';
	import fetchTenants from '../../TenantManagement/services/fetchTenants';
	import listProducts from '../../ProductManagement/services/listProducts';
	import { handlePrimaryOrderCreate } from '../viewmodels/PrimaryOrderViewModel';

	import { userStore } from '$lib/viewmodels/ProfileViewModel';

	const dispatch = createEventDispatcher();

	// Writable store for form state management
	const formStore = writable({
		tenantId: $userStore.tenantId,
		distributorId: '',
		productId: '',
		billQuantity: '',
		freeQuantity: '',
		remarks: '',
		errors: {},
		isSubmitting: false,
		isLoadingProducts: false,
		isLoadingTenants: false
	});

	// Reactive variables

	const tenants = writable([]);
	const products = writable([]);
	const users = writable([]);
	let currentUser = null;
	let isAdmin = false;
	let effectiveTenantId = null;

	// Subscribe to user store
	$: if ($userStore) {
		currentUser = $userStore;
		isAdmin = currentUser?.role === 'ADMIN';

		// Set effective tenant ID based on user role
		if (isAdmin) {
			// Admin can select tenant, so we wait for selection
			effectiveTenantId = $formStore.tenantId || null;
		} else {
			// Non-admin uses their own tenant
			effectiveTenantId = currentUser?.tenantId || null;
			// Auto-set the tenant in form for non-admin users
			if (effectiveTenantId && !$formStore.tenantId) {
				formStore.update((state) => ({ ...state, tenantId: effectiveTenantId }));
			}
		}
	}

	// Reactive statement to fetch products when tenant changes
	$: if (effectiveTenantId) {
		fetchProducts(effectiveTenantId);
	}

	// Reactive statement to fetch users when tenant changes
	$: if (effectiveTenantId && currentUser?._id) {
		loadUsers(effectiveTenantId);
	}

	onMount(async () => {
		// Load initial data
		if ($userStore.role == 'ADMIN') {
			await loadTenants();
		}
		
	});

	async function loadTenants() {
		if (!isAdmin) return; // Only load tenants for admin users

		formStore.update((state) => ({ ...state, isLoadingTenants: true }));

		try {
			const response = await fetchTenants();
			tenants.set(response || []);
		} catch (error) {
			console.error('Error loading tenants:', error);
			formStore.update((state) => ({
				...state,
				errors: { ...state.errors, tenant: 'Failed to load tenants' }
			}));
		} finally {
			formStore.update((state) => ({ ...state, isLoadingTenants: false }));
		}
	}

	async function loadUsers() {
		if (!currentUser?._id) return;

		try {
			const response = await fetchUsers({
				tenantId: $formStore.tenantId,
				rootUserId: currentUser._id,
				role: 'DIST'
			});
			users.set(response || []);
			console.log('Users:', $users);
		} catch (error) {
			console.error('Error loading users:', error);
		}
	}

	async function fetchProducts(tenantId) {
		formStore.update((state) => ({ ...state, isLoadingProducts: true }));

		try {
			const response = await listProducts({ tenantId });
			products.set(response.data || []);
		} catch (error) {
			console.error('Error loading products:', error);
			formStore.update((state) => ({
				...state,
				errors: { ...state.errors, product: 'Failed to load products' }
			}));
		} finally {
			formStore.update((state) => ({ ...state, isLoadingProducts: false }));
		}
	}

	function handleTenantChange(event) {
		const tenantId = event.target.value;
		formStore.update((state) => ({
			...state,
			tenantId: tenantId,
			productId: '', // Reset product selection when tenant changes
			errors: { ...state.errors, tenant: null }
		}));
	}

	function handleFieldChange(field, value) {
		formStore.update((state) => ({
			...state,
			[field]: value,
			errors: { ...state.errors, [field]: null }
		}));
	}

	function validateForm() {
		const errors = {};
		const form = $formStore;

		if (isAdmin && !form.tenantId) {
			errors.tenant = 'Please select a tenant';
		}
		if (!form.distributorId) {
			errors.distributor = 'Please select a distributor';
		}
		if (!form.productId) {
			errors.product = 'Please select a product';
		}
		if (!form.billQuantity || form.billQuantity <= 0) {
			errors.billQuantity = 'Please enter a valid bill quantity';
		}
		if (form.freeQuantity && form.freeQuantity < 0) {
			errors.freeQuantity = 'Free quantity cannot be negative';
		}

		formStore.update((state) => ({ ...state, errors }));
		return Object.keys(errors).length === 0;
	}

	async function handleSubmit() {
		if (!validateForm()) return;

		formStore.update((state) => ({ ...state, isSubmitting: true }));

		const form = $formStore;
		const purchaseOrder = {
			tenantId: effectiveTenantId,
			distributorId: $formStore.distributorId,
			productId: $formStore.productId,
			chargeableQuantity: parseInt(form.billQuantity),
			freeQuantity: parseInt(form.freeQuantity) || 0,
			orderDate: new Date(),
			orderRemarks: form.remarks.trim()
		};

		try {
			await handlePrimaryOrderCreate(purchaseOrder);
			resetForm();
		} catch (error) {
			console.error('Error submitting purchase order:', error);
			formStore.update((state) => ({
				...state,
				errors: { ...state.errors, submit: 'Error recording purchase order. Please try again.' }
			}));
		} finally {
			formStore.update((state) => ({ ...state, isSubmitting: false }));
		}
	}

	function resetForm() {
		formStore.update((state) => ({
			...state,
			tenantId: isAdmin ? '' : effectiveTenantId,
			distributorId: '',
			productId: '',
			billQuantity: '',
			freeQuantity: '',
			remarks: '',
			errors: {}
		}));
	}

	function handleCancel() {
		dispatch('cancel');
	}
</script>

<div class="min-h-screen bg-slate-50 p-8 font-sans">
	<!-- Main Content -->
	<div class="mx-auto max-w-4xl">
		<div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
			<!-- Form Header -->
			<div class="border-b border-slate-200 bg-slate-50 p-8">
				<div class="flex flex-col items-center gap-4 text-center md:flex-row md:text-left">
					<div class="flex-shrink-0 rounded-xl bg-blue-500 p-3">
						<svg class="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
							></path>
						</svg>
					</div>
					<div class="flex-1">
						<h2 class="mb-1 text-2xl font-semibold text-slate-800">Record Purchase Order</h2>
						<p class="text-sm text-slate-600">
							Fill in the details below to record a new purchase order
						</p>
					</div>
				</div>
			</div>

			<!-- Form -->
			<form on:submit|preventDefault={handleSubmit} class="flex flex-col gap-6 p-8">
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
					<!-- Tenant Selection (Only for Admin) -->
					{#if isAdmin}
						<div class="flex flex-col gap-2 md:col-span-2">
							<label for="tenant" class="text-sm font-medium text-gray-700">
								Tenant <span class="text-red-500">*</span>
							</label>
							<select
								id="tenant"
								value={$formStore.tenantId}
								on:change={handleTenantChange}
								disabled={$formStore.isLoadingTenants}
								class="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 {$formStore
									.errors.tenant
									? 'border-red-500 focus:border-red-500 focus:ring-red-100'
									: ''}"
							>
								<option value="">
									{$formStore.isLoadingTenants ? 'Loading tenants...' : 'Select a tenant...'}
								</option>
								{#each $tenants as tenant}
									<option value={tenant._id}>{tenant.name}</option>
								{/each}
							</select>
							{#if $formStore.errors.tenant}
								<span class="text-xs text-red-500">{$formStore.errors.tenant}</span>
							{/if}
						</div>
					{/if}

					<!-- Distributor Selection -->
					<div class="flex flex-col gap-2">
						<label for="distributor" class="text-sm font-medium text-gray-700">
							Distributor <span class="text-red-500">*</span>
						</label>
						<select
							id="distributor"
							value={$formStore.distributorId}
							on:change={(e) => handleFieldChange('distributorId', e.target.value)}
							class="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 focus:outline-none {$formStore
								.errors.distributor
								? 'border-red-500 focus:border-red-500 focus:ring-red-100'
								: ''}"
						>
							<option value="">Select a distributor...</option>
							{#each $users as distributor}
								<option value={distributor._id}>{distributor.username}</option>
							{/each}
						</select>
						{#if $formStore.errors.distributor}
							<span class="text-xs text-red-500">{$formStore.errors.distributor}</span>
						{/if}
					</div>

					<!-- Product Selection -->
					<div class="flex flex-col gap-2">
						<label for="product" class="text-sm font-medium text-gray-700">
							Product <span class="text-red-500">*</span>
						</label>
						<select
							id="product"
							value={$formStore.productId}
							on:change={(e) => handleFieldChange('productId', e.target.value)}
							disabled={$formStore.isLoadingProducts || !effectiveTenantId}
							class="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 {$formStore
								.errors.product
								? 'border-red-500 focus:border-red-500 focus:ring-red-100'
								: ''}"
						>
							<option value="">
								{#if !effectiveTenantId}
									Select a tenant first...
								{:else if $formStore.isLoadingProducts}
									Loading products...
								{:else}
									Select a product...
								{/if}
							</option>
							{#each $products as product}
								<option value={product._id}>{product.name} ({product.code || product._id})</option>
							{/each}
						</select>
						{#if $formStore.errors.product}
							<span class="text-xs text-red-500">{$formStore.errors.product}</span>
						{/if}
					</div>

					<!-- Bill Quantity -->
					<div class="flex flex-col gap-2">
						<label for="billQuantity" class="text-sm font-medium text-gray-700">
							Bill Quantity <span class="text-red-500">*</span>
						</label>
						<input
							id="billQuantity"
							type="number"
							min="1"
							value={$formStore.billQuantity}
							on:input={(e) => handleFieldChange('billQuantity', e.target.value)}
							placeholder="Enter quantity"
							class="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 focus:outline-none {$formStore
								.errors.billQuantity
								? 'border-red-500 focus:border-red-500 focus:ring-red-100'
								: ''}"
						/>
						{#if $formStore.errors.billQuantity}
							<span class="text-xs text-red-500">{$formStore.errors.billQuantity}</span>
						{/if}
					</div>

					<!-- Free Quantity -->
					<div class="flex flex-col gap-2">
						<label for="freeQuantity" class="text-sm font-medium text-gray-700">Free Quantity</label
						>
						<input
							id="freeQuantity"
							type="number"
							min="0"
							value={$formStore.freeQuantity}
							on:input={(e) => handleFieldChange('freeQuantity', e.target.value)}
							placeholder="Enter free qty"
							class="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 focus:outline-none {$formStore
								.errors.freeQuantity
								? 'border-red-500 focus:border-red-500 focus:ring-red-100'
								: ''}"
						/>
						{#if $formStore.errors.freeQuantity}
							<span class="text-xs text-red-500">{$formStore.errors.freeQuantity}</span>
						{/if}
					</div>
				</div>

				<!-- Remarks -->
				<div class="flex flex-col gap-2">
					<label for="remarks" class="text-sm font-medium text-gray-700">Remarks</label>
					<textarea
						id="remarks"
						value={$formStore.remarks}
						on:input={(e) => handleFieldChange('remarks', e.target.value)}
						placeholder="Add any additional notes or remarks..."
						class="min-h-20 w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 focus:outline-none"
						rows="4"
					></textarea>
				</div>

				<!-- Error Message -->
				{#if $formStore.errors.submit}
					<div class="rounded-lg border border-red-200 bg-red-50 p-4">
						<p class="text-sm text-red-600">{$formStore.errors.submit}</p>
					</div>
				{/if}

				<!-- Submit Buttons -->
				<div class="flex flex-col gap-4 border-t border-slate-200 pt-4 md:flex-row">
					<button
						type="button"
						on:click={handleCancel}
						disabled={$formStore.isSubmitting}
						class="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-600 transition-all duration-200 hover:border-gray-400 hover:bg-gray-50 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
					>
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							></path>
						</svg>
						Cancel
					</button>
					<button
						type="button"
						on:click={resetForm}
						disabled={$formStore.isSubmitting}
						class="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-blue-500 bg-white px-6 py-3 text-sm font-medium text-blue-500 transition-all duration-200 hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
					>
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
							></path>
						</svg>
						Reset
					</button>
					<button
						type="submit"
						disabled={$formStore.isSubmitting}
						class="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-blue-500 bg-blue-500 px-6 py-3 text-sm font-medium text-white transition-all duration-200 hover:border-blue-600 hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
					>
						{#if $formStore.isSubmitting}
							<div
								class="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
							></div>
							Recording...
						{:else}
							<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M5 13l4 4L19 7"
								></path>
							</svg>
							Record Order
						{/if}
					</button>
				</div>
			</form>
		</div>
	</div>
</div>
