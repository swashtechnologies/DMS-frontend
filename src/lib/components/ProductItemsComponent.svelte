<script>
	import { createEventDispatcher } from 'svelte';

	// Props
	export let items = []; // Array of invoice items
	export let products = []; // Array of available products to select from
	export let type = 'invoice'; // 'invoice', 'return', 'purchase', 'order', etc.
	export let readonly = false; // If true, fields will be read-only
	export let allowBatchTracking = true; // If batch tracking is enabled
	export let allowExpiryTracking = true; // If expiry date tracking is enabled
	export let allowMfgDateTracking = true; // If manufacturing date tracking is enabled
	export let displayText = {
		title: 'Invoice Items',
		addItem: 'Add Item',
		noItems: 'No items added yet. Click "Add Item" to begin.',
		headings: {
			product: 'Product',
			batch: 'Batch',
			mfgDate: 'Mfg Date',
			expiryDate: 'Expiry Date',
			price: 'Price',
			quantity: 'Qty',
			total: 'Total'
		}
	};

	const dispatch = createEventDispatcher();

	// Initial item structure
	const defaultItem = {
		productId: '',
		productSnapshot: { name: '', sku: '', price: 0 },
		batch: '',
		manufacturedDate: new Date().toISOString().split('T')[0],
		expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
		price: 0,
		quantity: 1
	};

	// Function to add a new item
	function addItem() {
		items = [...items, { ...defaultItem }];
		dispatch('update', { items });
	}

	// Function to remove an item
	function removeItem(index) {
		items = items.filter((_, i) => i !== index);
		dispatch('update', { items });
	}

	// Function to handle product selection change
	function handleProductChange(index, productId) {
		const selectedProduct = products.find((product) => product._id === productId);

		if (selectedProduct) {
			items[index].productSnapshot = {
				name: selectedProduct.name,
				sku: selectedProduct.sku,
				price: selectedProduct.mrp
			};
			items[index].price = selectedProduct.mrp;

			// Trigger update
			items = [...items];
			dispatch('update', { items });
		}
	}

	// Function to calculate item total
	function calculateItemTotal(item) {
		return (parseFloat(item.price) || 0) * (parseInt(item.quantity) || 0);
	}

	// Handle field changes
	function handleItemChange() {
		dispatch('update', { items });
	}
</script>

<div class="overflow-hidden rounded-lg border border-gray-200 bg-white">
	<div
		class="flex flex-col justify-between border-b border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center"
	>
		<h3 class="mb-2 text-lg font-medium text-gray-700 sm:mb-0">
			{displayText.title} <span class="text-red-500">*</span>
		</h3>
		{#if !readonly}
			<button
				type="button"
				class="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
				on:click={addItem}
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="mr-1 h-4 w-4"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M12 4v16m8-8H4"
					/>
				</svg>
				{displayText.addItem}
			</button>
		{/if}
	</div>

	<div class="overflow-x-auto">
		<table class="min-w-full divide-y divide-gray-200">
			<thead class="bg-gray-50">
				<tr>
					<th
						scope="col"
						class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
					>
						{displayText.headings.product}
					</th>
					{#if allowBatchTracking}
						<th
							scope="col"
							class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
						>
							{displayText.headings.batch}
						</th>
					{/if}
					{#if allowMfgDateTracking}
						<th
							scope="col"
							class="hidden px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase md:table-cell"
						>
							{displayText.headings.mfgDate}
						</th>
					{/if}
					{#if allowExpiryTracking}
						<th
							scope="col"
							class="hidden px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase md:table-cell"
						>
							{displayText.headings.expiryDate}
						</th>
					{/if}
					<th
						scope="col"
						class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
					>
						{displayText.headings.price}
					</th>
					<th
						scope="col"
						class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
					>
						{displayText.headings.quantity}
					</th>
					<th
						scope="col"
						class="px-4 py-3 text-right text-xs font-medium tracking-wider text-gray-500 uppercase"
					>
						{displayText.headings.total}
					</th>
					{#if !readonly}
						<th
							scope="col"
							class="px-4 py-3 text-center text-xs font-medium tracking-wider text-gray-500 uppercase"
						>
							Actions
						</th>
					{/if}
				</tr>
			</thead>
			<tbody class="divide-y divide-gray-200 bg-white">
				{#each items as item, index}
					<tr class="hover:bg-gray-50">
						<td class="px-4 py-3">
							{#if readonly}
								<div class="text-sm text-gray-900">
									{item.productSnapshot?.name || 'N/A'}
								</div>
								<div class="text-xs text-gray-500">
									{item.productSnapshot?.sku || ''}
								</div>
							{:else}
								<select
									bind:value={item.productId}
									on:change={(e) => handleProductChange(index, e.target.value)}
									class="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
									disabled={readonly}
								>
									<option value="">Select Product</option>
									{#each products as product}
										<option value={product._id}>{product.name}</option>
									{/each}
								</select>
							{/if}
						</td>

						{#if allowBatchTracking}
							<td class="px-4 py-3">
								<input
									type="text"
									bind:value={item.batch}
									on:input={handleItemChange}
									placeholder="Batch #"
									class="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
									{readonly}
								/>
							</td>
						{/if}

						{#if allowMfgDateTracking}
							<td class="hidden px-4 py-3 md:table-cell">
								<input
									type="date"
									bind:value={item.manufacturedDate}
									on:change={handleItemChange}
									class="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
									{readonly}
								/>
							</td>
						{/if}

						{#if allowExpiryTracking}
							<td class="hidden px-4 py-3 md:table-cell">
								<input
									type="date"
									bind:value={item.expiryDate}
									on:change={handleItemChange}
									class="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
									{readonly}
								/>
							</td>
						{/if}

						<td class="px-4 py-3">
							<input
								type="number"
								bind:value={item.price}
								on:input={handleItemChange}
								step="0.01"
								min="0"
								placeholder="0.00"
								class="block w-15 rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
								{readonly}
							/>
						</td>

						<td class="px-4 py-3">
							<input
								type="number"
								bind:value={item.quantity}
								on:input={handleItemChange}
								min={type === 'return' ? '-9999' : '1'}
								placeholder="1"
								class="block w-15 rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
								{readonly}
							/>
						</td>

						<td class="px-4 py-3 text-right font-medium">
							${calculateItemTotal(item).toFixed(2)}
						</td>

						{#if !readonly}
							<td class="px-4 py-3 text-center">
								<button
									type="button"
									on:click={() => removeItem(index)}
									class="text-red-600 hover:text-red-900 focus:outline-none"
								>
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
											d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
										/>
									</svg>
								</button>
							</td>
						{/if}
					</tr>
				{/each}
				{#if items.length === 0}
					<tr>
						<td colspan="8" class="px-4 py-6 text-center text-gray-500">
							{displayText.noItems}
						</td>
					</tr>
				{/if}
			</tbody>
		</table>
	</div>
</div>
