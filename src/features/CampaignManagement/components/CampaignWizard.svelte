<!-- CampaignWizard.svelte -->
<script>
	import { onMount } from 'svelte';
	import {
		CalendarDays,
		BarChart4,
		Tag,
		Package,
		Settings,
		Check,
		Plus,
		X,
		Search
	} from 'lucide-svelte';
	import { createEventDispatcher } from 'svelte';

	import {
		tenantId,
		availableTenants,
		name,
		description,
		startDate,
		endDate,
		status,
		scheme,
		selectedCategory,
		availableCategories,
		outletSelection,
		filteredCategories,
		selectedCategories,
		selectedProducts,
		filteredProducts,
		categorySearchTerm,
		showSelectedProductsOnly,
		availableProductCategories,
		availableProducts,
		productSearchTerm,
		outletChannel,
		outletCategory,
		productSelection,
		productCategories,
		products,
		loading,
		errors,
		availableChannels // Added missing variable
	} from '../viewmodels/CampaignViewModel';

	import {
		getCategoryName,
		validateForm,
		loadInitialData,
		toggleAllFilteredProducts,
		handleTenantChange,
		toggleProduct,
		submitCampaign
	} from '../viewmodels/CampaignViewModel';

	const dispatch = createEventDispatcher();

	// Initialize any needed data or handlers
	onMount(async () => {
		await loadInitialData();
	});

	$: if ($tenantId) {
		handleTenantChange();
	}

	function closeModal() {
		dispatch('close');
	}
</script>

<div class="mx-auto max-w-4xl rounded-lg bg-white p-6 shadow-lg">
	{#if $loading}
		<div class="flex h-64 items-center justify-center">
			<div class="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-blue-600"></div>
		</div>
	{:else}
		<div class="mb-8 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-700 p-6 shadow-lg">
			<div class="mx-auto max-w-3xl">
				<h2 class="mb-2 text-3xl font-bold text-white">Create New Campaign</h2>
				<p class="text-blue-100">Fill in all fields to create a new marketing campaign</p>
				<div class="mt-4 h-1 w-24 rounded-full bg-white/30"></div>
			</div>
		</div>

		<!-- Campaign Form - All sections visible at once -->
		<div class="space-y-8">
			<!-- Section: Tenant Selection -->
			<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
				<h3 class="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-800">
					<Package size={20} />
					Tenant Selection
				</h3>
				<div class="grid grid-cols-1 gap-6">
					<div>
						<label class="mb-1 block text-sm font-medium text-gray-700">Select Tenant</label>
						<select
							bind:value={$tenantId}
							class="w-full rounded border p-2 {$errors.tenantId ? 'border-red-500' : ''}"
						>
							<option value="">-- Select Tenant --</option>
							{#each $availableTenants as tenant}
								<option value={tenant._id}>{tenant.name}</option>
							{/each}
						</select>
						{#if $errors.tenantId}
							<p class="mt-1 text-sm text-red-500">{$errors.tenantId}</p>
						{/if}
					</div>
				</div>
			</div>
			<!-- Section 1: Basic Details -->
			<div
				class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
			>
				<h3 class="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-800">
					<Tag size={20} class="text-blue-600" />
					Campaign Details
				</h3>
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
					<div class="col-span-2">
						<label class="mb-1 block text-sm font-medium text-gray-700">Campaign Name</label>
						<input
							type="text"
							bind:value={$name}
							placeholder="Enter campaign name"
							class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.name
								? 'border-red-500 ring-red-200'
								: ''}"
						/>
						{#if $errors.name}
							<p class="mt-1 text-sm text-red-500">{$errors.name}</p>
						{/if}
					</div>

					<div class="col-span-2">
						<label class="mb-1 block text-sm font-medium text-gray-700">Description</label>
						<textarea
							bind:value={$description}
							placeholder="Describe your campaign"
							class="h-24 w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.description
								? 'border-red-500 ring-red-200'
								: ''}"
						></textarea>
						{#if $errors.description}
							<p class="mt-1 text-sm text-red-500">{$errors.description}</p>
						{/if}
					</div>

					<div>
						<label class="mb-1 block text-sm font-medium text-gray-700">Campaign Type</label>
						<select
							bind:value={$scheme.type}
							class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.type
								? 'border-red-500 ring-red-200'
								: ''}"
						>
							<option value="DISCOUNT">Discount Campaign</option>
							<option value="QUANTITY">Quantity Campaign</option>
							<option value="BOGO">Buy One Get One (BOGO)</option>
							<option value="BUY_X_GET_Y">Buy X Get Y</option>
						</select>
						{#if $errors.type}
							<p class="mt-1 text-sm text-red-500">{$errors.type}</p>
						{/if}
					</div>

					<div>
						<label class="mb-1 block text-sm font-medium text-gray-700">Campaign Status</label>
						<select
							bind:value={$status}
							class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
						>
							<option value="ACTIVE">Active</option>
							<option value="INACTIVE">Inactive</option>
						</select>
					</div>
				</div>
			</div>

			<!-- Section 2: Timing -->
			<div
				class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
			>
				<h3 class="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-800">
					<CalendarDays size={20} class="text-blue-600" />
					Campaign Duration
				</h3>
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
					<div>
						<label class="mb-1 block text-sm font-medium text-gray-700">Start Date</label>
						<input
							type="date"
							bind:value={$startDate}
							class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.startDate
								? 'border-red-500 ring-red-200'
								: ''}"
						/>
						{#if $errors.startDate}
							<p class="mt-1 text-sm text-red-500">{$errors.startDate}</p>
						{/if}
					</div>
					<div>
						<label class="mb-1 block text-sm font-medium text-gray-700">End Date</label>
						<input
							type="date"
							bind:value={$endDate}
							class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.endDate
								? 'border-red-500 ring-red-200'
								: ''}"
						/>
						{#if $errors.endDate}
							<p class="mt-1 text-sm text-red-500">{$errors.endDate}</p>
						{/if}
					</div>
				</div>
				{#if $errors.dateRange}
					<p class="mt-1 text-sm text-red-500">{$errors.dateRange}</p>
				{/if}
			</div>

			<!-- Section 3: Outlet Selection -->
			<div
				class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
			>
				<h3 class="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-800">
					<Package size={20} class="text-blue-600" />
					Outlet Selection
				</h3>

				<div class="mb-4">
					<p class="mb-2 text-sm text-gray-600">
						Select exactly one of outlet channel or outlet category
					</p>

					<div class="mb-4 flex gap-6">
						<label class="flex items-center">
							<input
								type="radio"
								name="outletSelection"
								value="channel"
								bind:group={$outletSelection}
								class="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500"
							/>
							<span class="text-gray-700">Outlet Channel</span>
						</label>

						<label class="flex items-center">
							<input
								type="radio"
								name="outletSelection"
								value="category"
								bind:group={$outletSelection}
								class="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500"
							/>
							<span class="text-gray-700">Outlet Category</span>
						</label>
					</div>

					{#if $outletSelection === 'channel'}
						<div>
							<label class="mb-1 block text-sm font-medium text-gray-700">Select Channel</label>
							<select
								bind:value={$outletChannel}
								class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.outletChannel
									? 'border-red-500 ring-red-200'
									: ''}"
							>
								<option value="">-- Select Channel --</option>
								{#each $availableChannels as channel}
									<option value={channel.value}>{channel.label}</option>
								{/each}
							</select>
							{#if $errors.outletChannel}
								<p class="mt-1 text-sm text-red-500">{$errors.outletChannel}</p>
							{/if}
						</div>
					{:else}
						<div>
							<label class="mb-1 block text-sm font-medium text-gray-700">Select Category</label>
							<select
								bind:value={$outletCategory}
								class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.outletCategory
									? 'border-red-500 ring-red-200'
									: ''}"
							>
								<option value="">-- Select Category --</option>
								{#each $availableCategories as category}
									<option value={category.value}>{category.label}</option>
								{/each}
							</select>
							{#if $errors.outletCategory}
								<p class="mt-1 text-sm text-red-500">{$errors.outletCategory}</p>
							{/if}
						</div>
					{/if}
				</div>
			</div>

			<!-- Section 4: Product Selection (Improved) -->
			<div
				class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
			>
				<h3 class="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-800">
					<Package size={20} class="text-blue-600" />
					Product Selection
				</h3>

				<div class="mb-4">
					<p class="mb-2 text-sm text-gray-600">
						Select exactly one of product categories or specific products
					</p>

					<div class="mb-6 flex gap-6">
						<label class="flex items-center">
							<input
								type="radio"
								name="productSelection"
								value="categories"
								bind:group={$productSelection}
								class="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500"
							/>
							<span class="text-gray-700">Product Categories</span>
						</label>

						<label class="flex items-center">
							<input
								type="radio"
								name="productSelection"
								value="products"
								bind:group={$productSelection}
								class="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500"
							/>
							<span class="text-gray-700">Specific Products</span>
						</label>
					</div>

					{#if $productSelection === 'categories'}
						<!-- Improved Categories Selection -->
						<div>
							<label class="mb-1 block text-sm font-medium text-gray-700">Select Categories</label>

							<!-- Category Search -->
							<div
								class="mb-4 flex items-center overflow-hidden rounded-md border border-gray-300 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500"
							>
								<div class="p-2 text-gray-400">
									<Search size={18} />
								</div>
								<input
									type="text"
									bind:value={$categorySearchTerm}
									placeholder="Search categories..."
									class="w-full border-0 p-2 focus:outline-none"
								/>
							</div>

							<div class="mb-2 max-h-64 overflow-y-auto rounded-md border border-gray-300">
								{#each $filteredCategories as category}
									<div
										class="flex items-center rounded p-3 {$productCategories.includes(category._id)
											? 'bg-blue-50'
											: ''} transition-colors hover:bg-gray-50"
									>
										<input
											type="checkbox"
											id={`cat-${category._id}`}
											value={category._id}
											bind:group={$productCategories}
											class="mr-3 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
										/>
										<label for={`cat-${category._id}`} class="flex-1 cursor-pointer"
											>{category.name}</label
										>
									</div>
								{/each}

								{#if $filteredCategories.length === 0}
									<div class="p-3 text-center text-gray-500">No categories match your search</div>
								{/if}
							</div>

							{#if $errors.productCategories}
								<p class="mt-1 text-sm text-red-500">{$errors.productCategories}</p>
							{/if}
						</div>
					{:else}
						<!-- Improved Products Selection -->
						<div>
							<label class="mb-1 block text-sm font-medium text-gray-700">Select Products</label>

							<!-- Product Selection Controls -->
							<div class="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
								<!-- Search -->
								<div
									class="flex items-center overflow-hidden rounded-md border border-gray-300 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500"
								>
									<div class="p-2 text-gray-400">
										<Search size={18} />
									</div>
									<input
										type="text"
										bind:value={$productSearchTerm}
										placeholder="Search products..."
										class="w-full border-0 p-2 focus:outline-none"
									/>
								</div>

								<!-- Category Filter -->
								<div>
									<select
										bind:value={$selectedCategory}
										class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
									>
										<option value="">All Categories</option>
										{#each $availableProductCategories as category}
											<option value={category._id}>{category.name}</option>
										{/each}
									</select>
								</div>

								<!-- View Toggle -->
								<div class="flex items-center">
									<input
										type="checkbox"
										id="show-selected"
										bind:checked={$showSelectedProductsOnly}
										class="mr-2 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
									/>
									<label for="show-selected" class="text-gray-700"
										>Show selected only ({$products.length})</label
									>
								</div>
							</div>

							<!-- Selected Count & Bulk Actions -->
							<div class="mb-2 flex items-center justify-between rounded-md bg-gray-50 p-3">
								<span class="text-sm font-medium text-gray-700"
									>{$products.length} product(s) selected</span
								>
								<div class="flex gap-2">
									<button
										on:click={() => toggleAllFilteredProducts(true)}
										class="rounded-md bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100"
									>
										Select All Filtered
									</button>
									<button
										on:click={() => toggleAllFilteredProducts(false)}
										class="rounded-md bg-gray-100 px-3 py-1 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-200"
									>
										Clear Filtered
									</button>
								</div>
							</div>

							<!-- Product List -->
							<div class="mb-2 max-h-64 overflow-y-auto rounded-md border border-gray-300">
								{#each $filteredProducts as product}
									<div
										class="flex items-center border-b p-3 {$products.includes(product._id)
											? 'bg-blue-50'
											: ''} transition-colors hover:bg-gray-50"
										on:click={() => toggleProduct(product._id)}
									>
										<input
											type="checkbox"
											id={`prod-${product._id}`}
											checked={$products.includes(product._id)}
											class="mr-3 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
										/>
										<div class="flex-1 cursor-pointer">
											<div class="font-medium">{product.name}</div>
											<div class="text-xs text-gray-500">
												{getCategoryName(product.category)}
											</div>
										</div>
									</div>
								{/each}

								{#if $filteredProducts.length === 0}
									<div class="p-3 text-center text-gray-500">
										{$productSearchTerm || $selectedCategory
											? 'No products match your filters'
											: 'No products available'}
									</div>
								{/if}
							</div>

							{#if $errors.products}
								<p class="mt-1 text-sm text-red-500">{$errors.products}</p>
							{/if}

							<!-- Selected Products Summary -->
							{#if $products.length > 0}
								<div class="mt-3 rounded-md border border-gray-200 bg-gray-50 p-3">
									<h4 class="mb-2 font-medium text-gray-700">Selected Products:</h4>
									<div class="flex flex-wrap gap-2">
										{#each $products as productId}
											{#if $availableProducts.find((p) => p._id === productId)}
												<div class="flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm">
													{$availableProducts.find((p) => p._id === productId).name}
													<button
														class="ml-1 rounded-full p-1 text-blue-700 transition-colors hover:bg-blue-200"
														on:click={() => toggleProduct(productId)}
													>
														<X size={14} />
													</button>
												</div>
											{/if}
										{/each}
									</div>
								</div>
							{/if}
						</div>
					{/if}
				</div>
			</div>

			<!-- Section 5: Scheme Configuration -->
			<div
				class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
			>
				<h3 class="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-800">
					<Settings size={20} class="text-blue-600" />
					Scheme Configuration
				</h3>

				{#if $scheme.type === 'DISCOUNT'}
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div>
							<label class="mb-1 block text-sm font-medium text-gray-700">Discount Type</label>
							<select
								bind:value={$scheme.discountType}
								class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.discountType
									? 'border-red-500 ring-red-200'
									: ''}"
							>
								<option value="PERCENTAGE">Percentage Discount</option>
								<option value="FLAT">Flat Amount Discount</option>
							</select>
							{#if $errors.discountType}
								<p class="mt-1 text-sm text-red-500">{$errors.discountType}</p>
							{/if}
						</div>
						<div>
							<label class="mb-1 block text-sm font-medium text-gray-700">
								{$scheme.discountType === 'PERCENTAGE' ? 'Discount Percentage' : 'Discount Amount'}
							</label>
							<input
								type="number"
								bind:value={$scheme.discountValue}
								min="0"
								max={$scheme.discountType === 'PERCENTAGE' ? '100' : '99999'}
								class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.discountValue
									? 'border-red-500 ring-red-200'
									: ''}"
							/>
							{#if $errors.discountValue}
								<p class="mt-1 text-sm text-red-500">{$errors.discountValue}</p>
							{/if}
						</div>
					</div>
				{:else if $scheme.type === 'QUANTITY'}
					<div class="col-span-2 mb-4">
						<div class="rounded-md bg-blue-50 p-4">
							<p class="text-sm text-blue-800">
								<strong>Note:</strong> Products for this promotion will be based on your selection in
								the Product Selection section above.
							</p>
						</div>
					</div>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div>
							<label class="mb-1 block text-sm font-medium text-gray-700">Minimum Quantity</label>
							<input
								type="number"
								bind:value={$scheme.minQty}
								min="1"
								class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.minQty
									? 'border-red-500 ring-red-200'
									: ''}"
							/>
							{#if $errors.minQty}
								<p class="mt-1 text-sm text-red-500">{$errors.minQty}</p>
							{/if}
						</div>
						<div>
							<label class="mb-1 block text-sm font-medium text-gray-700">Bonus Quantity</label>
							<input
								type="number"
								bind:value={$scheme.bonusQty}
								min="1"
								class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.bonusQty
									? 'border-red-500 ring-red-200'
									: ''}"
							/>
							{#if $errors.bonusQty}
								<p class="mt-1 text-sm text-red-500">{$errors.bonusQty}</p>
							{/if}
						</div>
					</div>
				{:else if $scheme.type === 'BOGO'}
					<div class="col-span-2 mb-4">
						<div class="rounded-md bg-blue-50 p-4">
							<p class="text-sm text-blue-800">
								<strong>Note:</strong> Products for this Buy One Get One promotion will be based on your
								selection in the Product Selection section above.
							</p>
						</div>
					</div>
				{:else if $scheme.type === 'BUY_X_GET_Y'}
					<div class="col-span-2 mb-4">
						<div class="rounded-md bg-blue-50 p-4">
							<p class="text-sm text-blue-800">
								<strong>Note:</strong> Products for this promotion will be based on your selection in
								the Product Selection section above.
							</p>
						</div>
					</div>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div>
							<label class="mb-1 block text-sm font-medium text-gray-700">Buy Quantity</label>
							<input
								type="number"
								bind:value={$scheme.buyQuantity}
								min="1"
								class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.buyQuantity
									? 'border-red-500 ring-red-200'
									: ''}"
							/>
							{#if $errors.buyQuantity}
								<p class="mt-1 text-sm text-red-500">{$errors.buyQuantity}</p>
							{/if}
						</div>
						<div>
							<label class="mb-1 block text-sm font-medium text-gray-700">Get Quantity</label>
							<input
								type="number"
								bind:value={$scheme.getQuantity}
								min="1"
								class="w-full rounded-md border border-gray-300 p-2 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none {$errors.getQuantity
									? 'border-red-500 ring-red-200'
									: ''}"
							/>
							{#if $errors.getQuantity}
								<p class="mt-1 text-sm text-red-500">{$errors.getQuantity}</p>
							{/if}
						</div>
					</div>
				{/if}
			</div>

			<!-- Submit Button and calcel button -->
			<div class="flex justify-end gap-2">
				<button
					on:click={closeModal}
					class="flex items-center rounded-md bg-red-600 px-6 py-3 text-white transition-colors hover:bg-red-900 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:outline-none"
				>
					<X size={20} class="mr-2" />
					Cancel
				</button>
				<button
					on:click={submitCampaign}
					class="flex items-center rounded-md bg-blue-600 px-6 py-3 text-white transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:opacity-50"
					disabled={$loading}
				>
					<Check size={20} class="mr-2" />
					Create Campaign
				</button>
			</div>
		</div>
	{/if}
</div>
