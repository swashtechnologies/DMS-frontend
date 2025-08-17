<script>
	import { onMount } from 'svelte';
	import { writable, get } from 'svelte/store';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { tenants, products, suppliers, distributors } from '../viewmodels/OpeningStockViewModel';
	import {
		handleCreateOpeningStock,
		fetchSuppliersForOpeningStock,
		fetchDistributorsForOpeningStock,
		fetchProductsForOpeningStock,
		fetchTenantsForOpeningStock
	} from '../viewmodels/OpeningStockViewModel';
	import SearchableSelectField from '$lib/components/Form/SearchableSelectField.svelte';

	// Initialize form data with validation state
	const formData = writable({
		tenantId: $userStore.tenantId,
		distributorId: '',
		supplierId: '',
		productId: '',
		warehouseName: 'Not Relevant',
		batch: '',
		manufacturedDate: new Date().toISOString().split('T')[0], // Format YYYY-MM-DD
		expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1))
			.toISOString()
			.split('T')[0], // Default 1 year expiry
		currentStock: 0,
		reservedStock: 0,
		reorderLevel: 0
	});

	// Form validation state
	const formErrors = writable({});

	// Add a reactive date validator
	$: {
		const { manufacturedDate, expiryDate } = $formData;
		if (manufacturedDate && expiryDate && new Date(expiryDate) <= new Date(manufacturedDate)) {
			formErrors.update((errors) => ({
				...errors,
				dates: 'Expiry date must be after manufactured date'
			}));
		} else {
			// Clear the error if dates are valid
			formErrors.update((errors) => {
				const { dates, ...rest } = errors;
				return rest;
			});
		}
	}

	// Update isFormValid to include date validation
	$: isFormValid =
		$formData.tenantId &&
		$formData.distributorId &&
		$formData.supplierId &&
		$formData.productId &&
		$formData.batch &&
		!$formErrors.dates; // Make sure dates are valid too

	let previousTenantId = null;

	$: {
		const currentTenantId = $formData.tenantId;
		if (currentTenantId && currentTenantId !== previousTenantId) {
			previousTenantId = currentTenantId;

			// Reset dependent fields
			formData.update((fd) => ({ ...fd, distributorId: '', productId: '' }));

			// Fetch updated data
			fetchDistributorsForOpeningStock(currentTenantId);
			fetchProductsForOpeningStock(currentTenantId);
			fetchSuppliersForOpeningStock(currentTenantId); // This might not need to run every time unless it's tenant-specific
		}
	}

	// Handle form submission with improved error handling
	const handleSubmit = async (event) => {
		event.preventDefault();

		// Check if the form is valid before submission
		if (!isFormValid) {
			formErrors.update((errors) => ({
				...errors,
				submit: 'Please fill in all required fields correctly'
			}));
			return;
		}

		// Clear previous submission errors
		formErrors.update((errors) => {
			const { submit, ...rest } = errors;
			return rest;
		});

		try {
			await handleCreateOpeningStock(get(formData));

			// Reset form after successful submission (preserving tenant and other needed values)
			formData.update((fd) => ({
				...fd,
				batch: '',
				currentStock: 0,
				reservedStock: 0,
				reorderLevel: 0
				// Reset these fields only if needed
				// Keeping distributorId, supplierId, productId allows for faster data entry
				// of multiple batches of the same product
			}));

			addToast({ type: 'success', message: 'Opening stock created successfully' });
		} catch (error) {
			formErrors.update((errors) => ({
				...errors,
				submit: error.message || 'Failed to create opening stock'
			}));

			addToast({ type: 'error', message: 'Failed to create opening stock' });
		}
	};

	// Auto-focus the first input on component mount
	let firstInput;

	onMount(async () => {
		if ($userStore.role == 'ADMIN') {
			fetchTenantsForOpeningStock();
		}
	});
</script>

<div class="mx-auto max-w-4xl p-6">
	<div class="overflow-hidden rounded-xl bg-white shadow-xl">
		<!-- Modern gradient header with icon -->
		<div class="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-8 text-white">
			<div class="flex items-center">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="mr-4 h-10 w-10 text-white opacity-90"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
					/>
				</svg>
				<div>
					<h2 class="text-3xl font-bold tracking-tight">Opening Stock Management</h2>
					<p class="mt-1 text-lg opacity-90">Create inventory opening balances for your products</p>
				</div>
			</div>
		</div>

		<!-- Form content with improved spacing -->
		<div class="p-8">
			{#if Object.keys($formErrors).length > 0}
				<div class="mb-8 rounded-lg border-l-4 border-red-500 bg-red-50 p-4 text-red-700 shadow-sm">
					<div class="mb-1 flex items-center">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="mr-2 h-5 w-5"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
							/>
						</svg>
						<span class="font-medium">Please correct the following issues:</span>
					</div>
					{#each Object.values($formErrors) as error}
						<p class="ml-7 text-sm">&bull; {error}</p>
					{/each}
				</div>
			{/if}

			<form on:submit={handleSubmit} class="space-y-8">
				<!-- Progress indicator -->
				<div class="mb-6">
					<div class="mb-2 flex justify-between">
						<span class="text-sm font-medium text-gray-700">Form completion</span>
						<span class="text-sm font-medium text-blue-600">{isFormValid ? '100%' : '0%'}</span>
					</div>
					<div class="h-2 w-full overflow-hidden rounded-full bg-gray-200">
						<div
							class="h-full rounded-full bg-blue-600 transition-all duration-300"
							style="width: {isFormValid ? '100%' : '0%'}"
						></div>
					</div>
				</div>

				<div class="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-2">
					<!-- Left column: Primary selectors with enhanced styling -->
					<div class="space-y-6">
						<h3 class="border-b pb-2 text-lg font-medium text-gray-900">Business Information</h3>

						{#if $userStore.role === 'ADMIN'}
							<div class="relative" bind:this={firstInput}>
								<SearchableSelectField
									label="Tenant"
									options={$tenants.map((tenant) => ({ label: tenant.name, value: tenant._id }))}
									on:change={(event) => {
										$formData.tenantId = event.detail.value;
									}}
									required={true}
								/>
								<div
									class="absolute top-9 -left-4 h-6 w-1 rounded-r-md bg-blue-500 opacity-75"
								></div>
							</div>
						{:else}
							<div bind:this={firstInput}></div>
						{/if}

						<div class="relative">
							<SearchableSelectField
								label="Distributor"
								options={$distributors.map((distributor) => ({
									label: distributor.username,
									value: distributor._id
								}))}
								on:change={(event) => {
									$formData.distributorId = event.detail.value;
								}}
								disabled={!$formData.tenantId}
								required={true}
							/>
							<div class="absolute top-9 -left-4 h-6 w-1 rounded-r-md bg-blue-500 opacity-75"></div>
						</div>

						<div class="relative">
							<SearchableSelectField
								label="Supplier"
								options={$suppliers.map((supplier) => ({
									label: supplier.name,
									value: supplier._id
								}))}
								on:change={(event) => {
									$formData.supplierId = event.detail.value;
								}}
								required={true}
							/>
							<div class="absolute top-9 -left-4 h-6 w-1 rounded-r-md bg-blue-500 opacity-75"></div>
						</div>

						<div class="relative">
							<SearchableSelectField
								label="Product"
								options={$products.map((product) => ({ label: product.name, value: product._id }))}
								on:change={(event) => {
									$formData.productId = event.detail.value;
								}}
								required={true}
							/>
							<div class="absolute top-9 -left-4 h-6 w-1 rounded-r-md bg-blue-500 opacity-75"></div>
						</div>
					</div>

					<!-- Right column: Stock details with improved layout -->
					<div class="space-y-6">
						<h3 class="border-b pb-2 text-lg font-medium text-gray-900">Stock Details</h3>

						<div class="form-group">
							<label class="mb-1 block text-sm font-medium text-gray-700">Batch Number</label>
							<div class="relative">
								<span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-5 w-5"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"
										/>
									</svg>
								</span>
								<input
									type="text"
									class="w-full rounded-lg border border-gray-300 py-3 pr-4 pl-10 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
									bind:value={$formData.batch}
									placeholder="Enter batch number"
									required
								/>
							</div>
						</div>

						<div class="grid grid-cols-2 gap-6">
							<div class="form-group">
								<label class="mb-1 block text-sm font-medium text-gray-700">Manufactured Date</label
								>
								<div class="relative">
									<span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											class="h-5 w-5"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
											/>
										</svg>
									</span>
									<input
										type="date"
										class="w-full rounded-lg border border-gray-300 py-3 pr-4 pl-10 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
										bind:value={$formData.manufacturedDate}
									/>
								</div>
							</div>

							<div class="form-group">
								<label class="mb-1 block text-sm font-medium text-gray-700">Expiry Date</label>
								<div class="relative">
									<span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											class="h-5 w-5"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
											/>
										</svg>
									</span>
									<input
										type="date"
										class="w-full rounded-lg border border-gray-300 py-3 pr-4 pl-10 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
										bind:value={$formData.expiryDate}
									/>
								</div>
							</div>
						</div>

						<div class="rounded-lg border border-gray-200 bg-gray-50 p-4">
							<h4 class="mb-3 text-sm font-medium text-gray-700">Inventory Levels</h4>
							<div class="grid grid-cols-3 gap-4">
								<div class="form-group">
									<label class="mb-1 block text-xs font-medium text-gray-700">Current Stock</label>
									<div class="relative">
										<input
											type="number"
											min="0"
											class="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
											bind:value={$formData.currentStock}
										/>
									</div>
								</div>

								<div class="form-group">
									<label class="mb-1 block text-xs font-medium text-gray-700">Reserved</label>
									<div class="relative">
										<input
											type="number"
											min="0"
											class="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
											bind:value={$formData.reservedStock}
										/>
									</div>
								</div>

								<div class="form-group">
									<label class="mb-1 block text-xs font-medium text-gray-700">Reorder Level</label>
									<div class="relative">
										<input
											type="number"
											min="0"
											class="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
											bind:value={$formData.reorderLevel}
										/>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- Submit button with improved styling and feedback -->
				<div class="pt-6">
					<button
						type="submit"
						disabled={!isFormValid}
						class="group relative flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3.5 font-medium text-white shadow-lg transition-all duration-200 hover:from-blue-700 hover:to-indigo-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
					>
						<span class="absolute inset-y-0 left-0 flex items-center pl-3">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 group-hover:animate-pulse"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M12 6v6m0 0v6m0-6h6m-6 0H6"
								/>
							</svg>
						</span>
						<span class="ml-2">Create Opening Stock</span>
					</button>
					<p class="mt-2 text-center text-sm text-gray-600">
						{isFormValid
							? 'All required fields are complete.'
							: 'Please fill in all required fields.'}
					</p>
				</div>
			</form>
		</div>
	</div>
</div>
