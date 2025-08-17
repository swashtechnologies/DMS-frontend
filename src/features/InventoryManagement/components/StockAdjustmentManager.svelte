<script>
	import { onMount } from 'svelte';
	import { fade, slide } from 'svelte/transition';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { writable } from 'svelte/store';

	import {
		Building,
		ShoppingBag,
		Calendar,
		Filter,
		X,
		ChevronLeft,
		ChevronRight
	} from 'lucide-svelte';

	import {
		isInventoryLoading,
		paginationData,
		inventoryList
	} from '../viewmodels/StockAdjustmentViewModel';

	import { fetchFilteredInventory } from '../viewmodels/StockAdjustmentViewModel';
	import StockAdjustmentFilter from './StockAdjustmentFilter.svelte';
	import AdjustmentInventoryCard from './AdjustmentInventoryCard.svelte';
	import Pagination from '$lib/components/Pagination.svelte';

	const filters = writable({});

	// Handle filter changes more efficiently
	function handleFilterChange(event) {
		const newFilters = { ...$filters, ...event.detail };
		console.log(newFilters);
		filters.set(newFilters);

		fetchFilteredInventory(newFilters);
	}

	onMount(async () => {
		fetchFilteredInventory();
	});
</script>

<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
	<!-- Attractive Header -->
	<div class="mb-8 text-center">
		<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
			Stock Adjustment
		</h1>
		<p class="mx-auto max-w-3xl text-xl text-gray-600">Adjust Your Inventory Levels</p>
	</div>

	<!-- Filter Section with Modern Design -->
	<div class="mb-6" transition:slide>
		<StockAdjustmentFilter on:filterChange={handleFilterChange} />
	</div>

	<!-- Loading Indicator -->
	{#if $isInventoryLoading}
		<div
			class="flex flex-col items-center justify-center py-12"
			transition:fade={{ duration: 200 }}
		>
			<div class="mb-4 h-12 w-12 animate-spin rounded-full border-t-4 border-blue-500"></div>
			<p class="text-lg text-gray-600">Loading Inventory Data...</p>
		</div>
	{:else}
		<!-- Inventory List Section - Improved Layout -->
		<div class="space-y-4">
			{#if $inventoryList.length === 0}
				<!-- Empty state -->
				<div
					class="flex flex-col items-center justify-center rounded-lg bg-white p-12 text-center shadow-sm"
				>
					<svg
						class="mb-4 h-16 w-16 text-gray-400"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
						></path>
					</svg>
					<h3 class="mb-2 text-xl font-medium text-gray-900">No Inventory records found</h3>
					<p class="mb-6 text-base text-gray-600">
						Try adjusting your filters or selecting a different date range.
					</p>
				</div>
			{:else}
				<div class="space-y-4">
					{#each $inventoryList as inventoryRecord, index (inventoryRecord._id)}
						<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
							<!-- inventoryRecord Item Component - Now takes full remaining width -->
							<div class="flex-grow py-1">
								<AdjustmentInventoryCard item={inventoryRecord} />
							</div>
						</div>
					{/each}
				</div>

				<div class="mt-6">
					<Pagination
						pagination={{
							page: $paginationData.currentPage,
							limit: $paginationData.limit,
							totalCount: $paginationData.totalCount,
							totalPages: $paginationData.totalPages
						}}
						on:limitChange={(event) => {
							// Create a new filters object with pagination details
							const newFilters = {
								...get(filters),
								page: event.detail.page,
								limit: event.detail.limit
							};

							// Update stores in one go to avoid redundant API calls
							filters.set(newFilters);

							// Fetch inventoryList with updated filters
							fetchFilteredInventory(newFilters);
						}}
						on:pageChange={(event) => {
							// Create a new filters object with pagination details
							console.log(event.detail);
							const newFilters = {
								...get(filters),
								page: event.detail.page,
								limit: event.detail.limit
							};

							// Update stores in one go to avoid redundant API calls
							filters.set(newFilters);

							// Fetch inventoryList with updated filters
							fetchFilteredInventory(newFilters);
						}}
					/>
				</div>
			{/if}
		</div>
	{/if}
</div>
