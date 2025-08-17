<script>
	import { onMount } from 'svelte';
	export let item = {};
	import { handleCreateStockAdjustment } from '../viewmodels/StockAdjustmentViewModel';

	// Form input variables
	let adjustmentNote = '';
	let newCurrentStock;
	let newReservedStock;
	let newReorderLevel;
	let newManufactureDate;
	let newExpiryDate;

	// Original values for reset functionality
	let originalCurrentStock;
	let originalReservedStock;
	let originalReorderLevel;
	let originalManufactureDate;
	let originalExpiryDate;

	// Reactive variables
	let availableStock;
	let isLowStock;
	let isLoading = false;
	let successMessage = '';
	let errorMessage = '';
	let isFormChanged = false;

	// Function to format MongoDB date for input fields (YYYY-MM-DD)
	const formatDateForInput = (date) => {
		if (!date) return ''; // Handle null or undefined
		return new Date(date).toISOString().split('T')[0];
	};

	// Initialize values on mount
	onMount(() => {
		// Set initial values
		originalCurrentStock = item.currentStock || 0;
		originalReservedStock = item.reservedStock || 0;
		originalReorderLevel = item.reorderLevel || 10;
		originalManufactureDate = formatDateForInput(item.manufacturedDate);
		originalExpiryDate = formatDateForInput(item.expiryDate);

		// Set form values to match original values
		resetForm();

		// Compute initial values
		availableStock = newCurrentStock - newReservedStock;
		isLowStock = availableStock <= newReorderLevel;
	});

	// Reset form to original values
	const resetForm = () => {
		newCurrentStock = originalCurrentStock;
		newReservedStock = originalReservedStock;
		newReorderLevel = originalReorderLevel;
		newManufactureDate = originalManufactureDate;
		newExpiryDate = originalExpiryDate;
		adjustmentNote = '';
		errorMessage = '';
		successMessage = '';
	};

	// Watch for stock changes
	$: availableStock = newCurrentStock - newReservedStock;
	$: isLowStock = availableStock <= newReorderLevel;

	// Check if form has been changed
	$: isFormChanged =
		newCurrentStock !== originalCurrentStock ||
		newReservedStock !== originalReservedStock ||
		newReorderLevel !== originalReorderLevel ||
		newManufactureDate !== originalManufactureDate ||
		newExpiryDate !== originalExpiryDate ||
		adjustmentNote !== '';

	// Format currency
	const formatCurrency = (value) => {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'USD',
			minimumFractionDigits: 2
		}).format(value);
	};

	// Handle form submission
	const handleSubmit = async () => {
		isLoading = true;
		errorMessage = '';
		successMessage = '';

		try {
			await handleCreateStockAdjustment({
				inventoryId: item._id,
				productId: item.product?._id,
				tenantId: item.tenant?._id,
				distributorId: item.distributor?._id,
				currentStock: newCurrentStock,
				reservedStock: newReservedStock,
				reorderLevel: newReorderLevel,
				manufacturedDate: newManufactureDate,
				expiryDate: newExpiryDate,
				notes: adjustmentNote
			});

			successMessage = 'Stock updated successfully!';

			// Update the displayed values and original values
			item.currentStock = newCurrentStock;
			item.reservedStock = newReservedStock;
			item.reorderLevel = newReorderLevel;
			item.manufacturedDate = newManufactureDate ? new Date(newManufactureDate) : null;
			item.expiryDate = newExpiryDate ? new Date(newExpiryDate) : null;

			// Update original values after successful save
			originalCurrentStock = newCurrentStock;
			originalReservedStock = newReservedStock;
			originalReorderLevel = newReorderLevel;
			originalManufactureDate = newManufactureDate;
			originalExpiryDate = newExpiryDate;

			// Clear adjustment note after successful save
			adjustmentNote = '';
		} catch (error) {
			console.error('Error creating stock adjustment:', error);
			errorMessage = 'Failed to update stock. Please try again.';
		} finally {
			isLoading = false;

			// Auto-hide success message after 3 seconds
			if (successMessage) {
				setTimeout(() => {
					successMessage = '';
				}, 3000);
			}
		}
	};

	// Calculate days until expiry
	$: daysUntilExpiry = newExpiryDate
		? Math.ceil((new Date(newExpiryDate) - new Date()) / (1000 * 60 * 60 * 24))
		: null;

	// Determine expiry status for styling
	$: expiryStatus =
		daysUntilExpiry === null
			? 'unknown'
			: daysUntilExpiry < 0
				? 'expired'
				: daysUntilExpiry <= 30
					? 'warning'
					: 'good';
</script>

<div
	class="w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-md transition-all duration-200 hover:shadow-lg"
>
	<!-- Header with gradient background -->
	<div class="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 text-white">
		<div class="flex items-center justify-between">
			<div class="flex-1">
				<h3 class="text-lg font-semibold">{item.product?.name || 'Product Name'}</h3>
				<div class="mt-1 flex items-center gap-2">
					<span class="text-xs text-blue-100">Batch: {item.batch || 'N/A'}</span>
					<span class="text-xs text-blue-100">SKU: {item.product?.sku || 'N/A'}</span>
				</div>
			</div>
			<div class="flex flex-col items-end">
				<span class="text-xs text-blue-100">Total Value</span>
				<span class="text-xl font-bold"
					>{formatCurrency(item.product?.mrp * newCurrentStock || 0)}</span
				>
			</div>
		</div>
	</div>

	<!-- Status bar -->
	<div class="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2">
		<div class="flex items-center gap-2">
			{#if item.product?.brand}
				<span class="rounded-full bg-slate-200 px-2 py-1 text-xs text-slate-700"
					>{item.product.brand}</span
				>
			{/if}
			{#if item.product?.attributes?.length > 0}
				{#each item.product.attributes as attr}
					<span class="rounded-full bg-slate-200 px-2 py-1 text-xs text-slate-700"
						>{attr.value} {attr.unit}</span
					>
				{/each}
			{/if}
		</div>

		<div class="flex items-center">
			{#if isLowStock}
				<span
					class="rounded-full bg-gradient-to-r from-red-500 to-orange-500 px-3 py-1 text-xs font-medium text-white"
					>Low Stock</span
				>
			{:else}
				<span
					class="rounded-full bg-gradient-to-r from-green-500 to-emerald-500 px-3 py-1 text-xs font-medium text-white"
					>In Stock</span
				>
			{/if}
		</div>
	</div>

	<div class="p-4">
		{#if successMessage}
			<div class="mb-4 flex items-center rounded-lg bg-green-100 p-3 text-sm text-green-800">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="mr-2 h-5 w-5"
					viewBox="0 0 20 20"
					fill="currentColor"
				>
					<path
						fill-rule="evenodd"
						d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
						clip-rule="evenodd"
					/>
				</svg>
				{successMessage}
			</div>
		{/if}

		{#if errorMessage}
			<div class="mb-4 flex items-center rounded-lg bg-red-100 p-3 text-sm text-red-800">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="mr-2 h-5 w-5"
					viewBox="0 0 20 20"
					fill="currentColor"
				>
					<path
						fill-rule="evenodd"
						d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
						clip-rule="evenodd"
					/>
				</svg>
				{errorMessage}
			</div>
		{/if}

		{#if isFormChanged}
			<div
				class="mb-4 flex items-center rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="mr-2 h-5 w-5"
					viewBox="0 0 20 20"
					fill="currentColor"
				>
					<path
						d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"
					/>
				</svg>
				You have unsaved changes. Update stock or reset to original values.
			</div>
		{/if}

		<form on:submit|preventDefault={handleSubmit}>
			<!-- Stock Information -->
			<div class="mb-4">
				<h4 class="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
					Stock Adjustment
				</h4>
				<div class="grid grid-cols-3 gap-3">
					<div class="flex flex-col">
						<label for="currentStock" class="mb-1 text-xs text-slate-500">Current Stock</label>
						<input
							id="currentStock"
							type="number"
							class="focus:ring-opacity-50 rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
							bind:value={newCurrentStock}
							min="0"
						/>
					</div>
					<div class="flex flex-col">
						<label for="reservedStock" class="mb-1 text-xs text-slate-500">Reserved Stock</label>
						<input
							id="reservedStock"
							type="number"
							class="focus:ring-opacity-50 rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
							bind:value={newReservedStock}
							min="0"
						/>
					</div>
					<div class="flex flex-col">
						<label for="reorderLevel" class="mb-1 text-xs text-slate-500">Reorder Level</label>
						<input
							id="reorderLevel"
							type="number"
							class="focus:ring-opacity-50 rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
							bind:value={newReorderLevel}
							min="0"
						/>
					</div>
				</div>
			</div>

			<!-- Date Information -->
			<div class="mb-4">
				<h4 class="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">Dates</h4>
				<div class="grid grid-cols-2 gap-3">
					<div class="flex flex-col">
						<label for="manufacturedDate" class="mb-1 text-xs text-slate-500"
							>Manufactured Date</label
						>
						<input
							id="manufacturedDate"
							type="date"
							class="focus:ring-opacity-50 rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
							bind:value={newManufactureDate}
						/>
					</div>
					<div class="flex flex-col">
						<label for="expiryDate" class="mb-1 text-xs text-slate-500">Expiry Date</label>
						<div class="relative flex flex-row">
							<input
								id="expiryDate"
								type="date"
								class="focus:ring-opacity-50 w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
								class:border-red-300={expiryStatus === 'expired'}
								class:border-yellow-300={expiryStatus === 'warning'}
								class:border-green-300={expiryStatus === 'good'}
								bind:value={newExpiryDate}
							/>
							{#if daysUntilExpiry !== null}
								<div class="flex items-center w-40 p-2">
									{#if expiryStatus === 'expired'}
										<span class="text-xs font-medium text-red-600">Expired</span>
									{:else if expiryStatus === 'warning'}
										<span class="text-xs font-medium text-amber-600"
											>{daysUntilExpiry} days left</span
										>
									{:else}
										<span class="text-xs font-medium text-green-600"
											>{daysUntilExpiry} days left</span
										>
									{/if}
								</div>
							{/if}
						</div>
					</div>
				</div>
			</div>

			<!-- Product Information Summary (Read-only) -->
			<div
				class="mb-4 rounded-md border border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50 p-3"
			>
				<div class="grid grid-cols-2 gap-2">
					<div class="flex items-center gap-2">
						<span class="text-xs text-slate-500">Supplier:</span>
						<span class="text-xs font-medium text-slate-700">{item.supplier?.name || 'N/A'}</span>
					</div>
					<div class="flex items-center gap-2">
						<span class="text-xs text-slate-500">Warehouse:</span>
						<span class="text-xs font-medium text-slate-700"
							>{item.warehouseName || 'Main Warehouse'}</span
						>
					</div>
					<div class="flex items-center gap-2">
						<span class="text-xs text-slate-500">Distributor:</span>
						<span class="text-xs font-medium text-slate-700"
							>{item.distributor?.username || 'N/A'}</span
						>
					</div>
					<div class="flex items-center gap-2">
						<span class="text-xs text-slate-500">Tenant:</span>
						<span class="text-xs font-medium text-slate-700">{item.tenant?.name || 'N/A'}</span>
					</div>
				</div>
			</div>

			<!-- Adjustment Note -->
			<div class="mb-4">
				<label for="adjustmentNote" class="mb-1 block text-xs text-slate-500"
					>Reason for Adjustment</label
				>
				<textarea
					id="adjustmentNote"
					class="focus:ring-opacity-50 w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
					rows="2"
					placeholder="Enter reason for stock adjustment..."
					bind:value={adjustmentNote}
				></textarea>
			</div>

			<!-- Available Stock Summary -->
			<div
				class="mb-4 rounded-md p-3 text-center
				{isLowStock
					? 'border border-red-200 bg-gradient-to-r from-red-50 to-orange-50'
					: 'border border-green-200 bg-gradient-to-r from-green-50 to-emerald-50'}"
			>
				<div class="flex flex-col">
					<span class="text-xs text-slate-600">Available Stock After Adjustment:</span>
					<span class="text-xl font-bold {isLowStock ? 'text-red-600' : 'text-green-600'}"
						>{newCurrentStock - newReservedStock}</span
					>
				</div>
			</div>

			<!-- Submit/Reset Buttons -->
			<div class="flex gap-3">
				<button
					type="submit"
					class="flex-1 rounded-md bg-gradient-to-r from-blue-600 to-indigo-700 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:from-blue-700 hover:to-indigo-800 focus:ring focus:ring-blue-300 disabled:opacity-50"
					disabled={isLoading || !isFormChanged}
				>
					{#if isLoading}
						<span class="flex items-center justify-center">
							<svg
								class="mr-2 -ml-1 h-4 w-4 animate-spin text-white"
								xmlns="http://www.w3.org/2000/svg"
								fill="none"
								viewBox="0 0 24 24"
							>
								<circle
									class="opacity-25"
									cx="12"
									cy="12"
									r="10"
									stroke="currentColor"
									stroke-width="4"
								></circle>
								<path
									class="opacity-75"
									fill="currentColor"
									d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
								></path>
							</svg>
							Updating...
						</span>
					{:else}
						Update Stock
					{/if}
				</button>

				<button
					type="button"
					class="rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-all duration-200 hover:bg-slate-50 focus:ring focus:ring-slate-200 disabled:opacity-50"
					on:click={resetForm}
					disabled={isLoading || !isFormChanged}
				>
					Reset
				</button>
			</div>
		</form>
	</div>
</div>
