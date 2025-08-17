<script>
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import {
		Building,
		ShoppingBag,
		Calendar,
		Filter,
		X,
		ChevronLeft,
		ChevronRight,
		ChevronDown
	} from 'lucide-svelte';
	import {
		inventoryFilters,
		isInventoryLoading,
		tenants,
		suppliers,
		inventoryFiltersForm,
		paginationData,
		selectedInventory,
		inventoryList
	} from '../viewmodels/InventoryManagerViewModel';

	import {
		handleFilterChange,
		fetchSuppliersForInventoryManager,
		fetchTenantsForInventoryManager,
		fetchFilteredInventory,
		clearFilters,
		applyFilters
	} from '../viewmodels/InventoryManagerViewModel';

	import FilterWrapper from '$lib/components/Filters/FilterWrapper.svelte';
	import InventoryList from './InventoryList.svelte';

	// Add state for toggling advanced filters
	let showAdvancedFilters = false;

	onMount(async () => {
		await fetchSuppliersForInventoryManager();
		if ($userStore.role == 'ADMIN') {
			await fetchTenantsForInventoryManager();
		}

		await fetchFilteredInventory();
	});
</script>

<div class="flex flex-col">
	<header
		class="mb-8 rounded-xl border border-white/20 bg-white/70 p-6 shadow-lg backdrop-blur-lg"
		transition:fade
	>
		<div class="flex items-center justify-between">
			<div>
				<h1 class="text-3xl font-bold text-blue-600">View Inventory Levels</h1>
				<p class="mt-2 text-gray-500">Monitor and view inventory levels to stay updated on stock</p>
			</div>
		</div>
	</header>

	<FilterWrapper
		loading={$isInventoryLoading}
		title="Filter Inventory Records"
		on:clearFilters={clearFilters}
		on:applyFilters={applyFilters}
	>
		<div class="min-h-full rounded-2xl p-6">
			<div class="container mx-auto">
				<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
					<!-- Basic Filters -->
					<div class="space-y-4">
						<div class="group">
							<label for="batch" class="mb-2 block text-sm font-semibold text-indigo-700"
								>Batch</label
							>
							<div class="relative">
								<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
									<ShoppingBag
										class="h-5 w-5 text-indigo-400 transition-colors group-focus-within:text-indigo-600"
									/>
								</div>
								<input
									type="text"
									placeholder="Enter batch number"
									class="w-full rounded-lg border-0 bg-white/80 py-3 pr-4 pl-10 shadow-md transition-all duration-300 hover:shadow-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
									bind:value={$inventoryFiltersForm.batch}
									on:change={(event) => handleFilterChange('batch', event.target.value)}
								/>
							</div>
						</div>

						<div class="group">
							<label for="product" class="mb-2 block text-sm font-semibold text-indigo-700"
								>Product</label
							>
							<div class="relative">
								<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
									<ShoppingBag
										class="h-5 w-5 text-indigo-400 transition-colors group-focus-within:text-indigo-600"
									/>
								</div>
								<input
									type="text"
									placeholder="Enter product name"
									class="w-full rounded-lg border-0 bg-white/80 py-3 pr-4 pl-10 shadow-md transition-all duration-300 hover:shadow-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
									bind:value={$inventoryFiltersForm.productName}
									on:change={(event) => handleFilterChange('productName', event.target.value)}
								/>
							</div>
						</div>
					</div>

					{#if $userStore?.role === 'ADMIN' || $userStore?.role === 'STL'}
						<div class="space-y-4">
							<div class="group">
								<label for="distributor" class="mb-2 block text-sm font-semibold text-indigo-700"
									>Distributor</label
								>
								<div class="relative">
									<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
										<ShoppingBag
											class="h-5 w-5 text-indigo-400 transition-colors group-focus-within:text-indigo-600"
										/>
									</div>
									<input
										type="text"
										placeholder="Enter Distributor Name"
										class="w-full rounded-lg border-0 bg-white/80 py-3 pr-4 pl-10 shadow-md transition-all duration-300 hover:shadow-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
										bind:value={$inventoryFiltersForm.distributorName}
										on:change={(event) => handleFilterChange('distributorName', event.target.value)}
									/>
								</div>
							</div>
							{#if $userStore?.role === 'ADMIN'}
								<div class="group">
									<label for="tenant" class="mb-2 block text-sm font-semibold text-indigo-700"
										>Tenant</label
									>
									<div class="relative">
										<div
											class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
										>
											<Building
												class="h-5 w-5 text-indigo-400 transition-colors group-focus-within:text-indigo-600"
											/>
										</div>
										<select
											class="w-full appearance-none rounded-lg border-0 bg-white/80 py-3 pr-10 pl-10 shadow-md transition-all duration-300 hover:shadow-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
											bind:value={$inventoryFiltersForm.tenantId}
											on:change={(event) => handleFilterChange('tenantId', event.target.value)}
										>
											<option value="">All Tenants</option>
											{#each $tenants as tenant}
												<option value={tenant._id}>{tenant.name}</option>
											{/each}
										</select>
										<div
											class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3"
										>
											<ChevronDown class="h-5 w-5 text-indigo-400" />
										</div>
									</div>
								</div>
							{/if}
						</div>
					{/if}

					<div class="space-y-4">
						<div class="group">
							<label for="supplier" class="mb-2 block text-sm font-semibold text-indigo-700"
								>Supplier</label
							>
							<div class="relative">
								<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
									<ShoppingBag
										class="h-5 w-5 text-indigo-400 transition-colors group-focus-within:text-indigo-600"
									/>
								</div>
								<select
									class="w-full appearance-none rounded-lg border-0 bg-white/80 py-3 pr-10 pl-10 shadow-md transition-all duration-300 hover:shadow-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
									bind:value={$inventoryFiltersForm.supplierId}
									on:change={(event) => handleFilterChange('supplierId', event.target.value)}
								>
									<option value="">All Suppliers</option>
									{#each $suppliers as supplier}
										<option value={supplier._id}>{supplier.name}</option>
									{/each}
								</select>
								<div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
									<ChevronDown class="h-5 w-5 text-indigo-400" />
								</div>
							</div>
						</div>

						<div class="mt-4 flex justify-end">
							<button
								type="button"
								class="flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-white transition-colors hover:bg-indigo-600"
								on:click={() => (showAdvancedFilters = !showAdvancedFilters)}
							>
								{showAdvancedFilters ? 'Hide' : 'Show'} Advanced Filters
								<ChevronDown
									class="h-5 {showAdvancedFilters
										? 'rotate-180'
										: ''} w-5 transition-transform duration-300"
								/>
							</button>
						</div>
					</div>

					<!-- Advanced Filters Section -->
					{#if showAdvancedFilters}
						<div
							class="col-span-full mt-6 border-t border-indigo-100 pt-6"
							transition:fade={{ duration: 300 }}
						>
							<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
								<!-- Manufacturing Date Range -->
								<div class="rounded-xl bg-white/50 p-6 shadow-md">
									<h3 class="mb-4 text-lg font-semibold text-indigo-700">Manufacture Date Range</h3>
									<div class="space-y-4">
										<div class="relative">
											<div
												class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
											>
												<Calendar class="h-5 w-5 text-indigo-400" />
											</div>
											<input
												type="date"
												placeholder="From"
												class="w-full rounded-lg border-0 bg-white/80 py-3 pr-4 pl-10 shadow-md transition-all duration-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
												bind:value={$inventoryFiltersForm.minManufacturedDate}
												on:change={(event) =>
													handleFilterChange('minManufacturedDate', event.target.value)}
											/>
										</div>
										<div class="relative">
											<div
												class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
											>
												<Calendar class="h-5 w-5 text-indigo-400" />
											</div>
											<input
												type="date"
												placeholder="To"
												class="w-full rounded-lg border-0 bg-white/80 py-3 pr-4 pl-10 shadow-md transition-all duration-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
												bind:value={$inventoryFiltersForm.maxManufacturedDate}
												on:change={(event) =>
													handleFilterChange('maxManufacturedDate', event.target.value)}
											/>
										</div>
									</div>
								</div>

								<!-- Expiry Date Range -->
								<div class="rounded-xl bg-white/50 p-6 shadow-md">
									<h3 class="mb-4 text-lg font-semibold text-indigo-700">Expiry Date Range</h3>
									<div class="space-y-4">
										<div class="relative">
											<div
												class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
											>
												<Calendar class="h-5 w-5 text-indigo-400" />
											</div>
											<input
												type="date"
												placeholder="From"
												class="w-full rounded-lg border-0 bg-white/80 py-3 pr-4 pl-10 shadow-md transition-all duration-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
												bind:value={$inventoryFiltersForm.minExpiryDate}
												on:change={(event) =>
													handleFilterChange('minExpiryDate', event.target.value)}
											/>
										</div>
										<div class="relative">
											<div
												class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
											>
												<Calendar class="h-5 w-5 text-indigo-400" />
											</div>
											<input
												type="date"
												placeholder="To"
												class="w-full rounded-lg border-0 bg-white/80 py-3 pr-4 pl-10 shadow-md transition-all duration-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
												bind:value={$inventoryFiltersForm.maxExpiryDate}
												on:change={(event) =>
													handleFilterChange('maxExpiryDate', event.target.value)}
											/>
										</div>
									</div>
								</div>

								<!-- Stock Value Range -->
								<div class="rounded-xl bg-white/50 p-6 shadow-md">
									<h3 class="mb-4 text-lg font-semibold text-indigo-700">Current Stock Range</h3>
									<div class="space-y-4">
										<div class="relative">
											<div
												class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
											>
												<ShoppingBag class="h-5 w-5 text-indigo-400" />
											</div>
											<input
												type="number"
												placeholder="Min stock"
												class="w-full rounded-lg border-0 bg-white/80 py-3 pr-4 pl-10 shadow-md transition-all duration-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
												bind:value={$inventoryFiltersForm.minStock}
												on:change={(event) => handleFilterChange('minStock', event.target.value)}
											/>
										</div>
										<div class="relative">
											<div
												class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
											>
												<ShoppingBag class="h-5 w-5 text-indigo-400" />
											</div>
											<input
												type="number"
												placeholder="Max stock"
												class="w-full rounded-lg border-0 bg-white/80 py-3 pr-4 pl-10 shadow-md transition-all duration-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
												bind:value={$inventoryFiltersForm.maxStock}
												on:change={(event) => handleFilterChange('maxStock', event.target.value)}
											/>
										</div>
									</div>
								</div>
							</div>
						</div>
					{/if}
				</div>
			</div>
		</div>
	</FilterWrapper>

	<InventoryList inventoryList={$inventoryList} />

	<!-- Pagination -->

	<section
		class="mt-8 flex items-center justify-between rounded-lg border border-gray-100 bg-white p-4 shadow-sm"
	>
		<div class="flex items-center space-x-4">
			<button
				disabled={$paginationData.currentPage === 1}
				on:click={() => {
					handleFilterChange({ page: $paginationData.currentPage - 1 });
					applyFilters();
				}}
				class="flex items-center justify-center rounded-md bg-blue-50 px-4 py-2 text-blue-600
                           transition-colors duration-200
                           hover:bg-blue-100
                           disabled:bg-gray-100 disabled:text-gray-400"
			>
				<ChevronLeft class="mr-2" size={20} />
				Previous
			</button>

			<span class="text-gray-600">
				Page
				<span class="mx-1 font-semibold text-blue-600">
					{$paginationData.currentPage}
				</span>
				of
				<span class="ml-1 font-semibold text-gray-800">
					{$paginationData.totalPages}
				</span>
			</span>

			<button
				disabled={$paginationData.currentPage === $paginationData.totalPages}
				on:click={() => {
					handleFilterChange({ page: $paginationData.currentPage + 1 });
					applyFilters();
				}}
				class="flex items-center justify-center rounded-md bg-blue-50 px-4 py-2 text-blue-600
                           transition-colors duration-200
                           hover:bg-blue-100
                           disabled:bg-gray-100 disabled:text-gray-400"
			>
				Next
				<ChevronRight class="ml-2" size={20} />
			</button>
		</div>

		<div class="rounded-full bg-gray-50 px-4 py-2 text-gray-600">
			Total Items:
			<span class="ml-1 font-semibold text-gray-800">
				{$paginationData.totalCount}
			</span>
		</div>
	</section>
</div>
