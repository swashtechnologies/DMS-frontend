<script>
	import { onMount } from 'svelte';
	import { fade, slide } from 'svelte/transition';
	import { writable } from 'svelte/store';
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
		isInventoryLoading,
		paginationData,
		selectedInventory,
		inventoryList
	} from '../viewmodels/InventoryManagerViewModel';

	import { fetchFilteredInventory } from '../viewmodels/InventoryManagerViewModel';

	import InventoryFilter from './InventoryFilter.svelte';
	import InventoryCard from './InventoryCard.svelte';
	import ExcelInventoryExport from './ExcelInventoryExport.svelte';
	import Pagination from '$lib/components/Pagination.svelte';

	const selectedInventoryIds = writable([]);
	const filters = writable({});

	function toggleSelectAll() {
		// If all items are already selected, deselect all
		if ($selectedInventoryIds.length === $inventoryList.length && $inventoryList.length > 0) {
			selectedInventoryIds.set([]);
		} else {
			// Otherwise, select all items
			const allIds = $inventoryList.map((Inventory) => Inventory._id);
			selectedInventoryIds.set(allIds);
		}
	}

	function toggleInventorySelection(id) {
		// Check if the ID is already in the selected list
		if ($selectedInventoryIds.includes(id)) {
			// If yes, remove it (deselect)
			selectedInventoryIds.update((ids) => ids.filter((existingId) => existingId !== id));
		} else {
			// If not, add it (select)
			selectedInventoryIds.update((ids) => [...ids, id]);
		}
	}

	// Function to check if all inventoryList are selected
	$: isAllSelected =
		$inventoryList.length > 0 && $selectedInventoryIds.length === $inventoryList.length;

	// Function to check if some inventoryList are selected but not all
	$: isPartiallySelected =
		$selectedInventoryIds.length > 0 && $selectedInventoryIds.length < $inventoryList.length;

	// Handle filter changes more efficiently
	function handleFilterChange(event) {
		const newFilters = { ...$filters, ...event.detail };
		console.log(newFilters);
		filters.set(newFilters);

		fetchFilteredInventory(newFilters);

		//handledistri$inventoryList(newFilters);
		selectedInventoryIds.set([]);
	}

	onMount(async () => {
		await fetchFilteredInventory();
	});
</script>

<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
	<!-- Attractive Header -->
	<div class="mb-8 text-center">
		<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
			Inventory Monitor
		</h1>
		<p class="mx-auto max-w-3xl text-xl text-gray-600">Monitor your Distributor Inventory</p>
	</div>

	<!-- Filter Section with Modern Design -->
	<div class="mb-6" transition:slide>
		<InventoryFilter on:filterChange={handleFilterChange} />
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
		<!-- Export Actions Row - Improved Layout -->
		<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
			<!-- Selection Counter and Select All -->
			<div class="flex items-center space-x-3">
				{#if $inventoryList.length > 0}
					<label class="flex items-center">
						<input
							type="checkbox"
							checked={isAllSelected}
							indeterminate={isPartiallySelected}
							on:change={toggleSelectAll}
							class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
						/>
						<span class="ml-2 font-medium text-gray-700">Select All</span>
					</label>

					{#if $selectedInventoryIds.length > 0}
						<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
							{$selectedInventoryIds.length} Inventory Record{$selectedInventoryIds.length === 1
								? ''
								: 's'} selected
						</span>
					{/if}
				{/if}
			</div>

			<!-- Excel Export Button -->
			<ExcelInventoryExport
				inventoryList={$inventoryList}
				isInventoryLoading={$isInventoryLoading}
				selectedInventoryIds={$selectedInventoryIds}
				disabled={$isInventoryLoading || $selectedInventoryIds.length === 0}
			/>
		</div>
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
							<!-- Checkbox for inventoryRecord selection - Better aligned -->
							<div class="self-start py-5 pr-2 pl-4">
								<input
									type="checkbox"
									checked={$selectedInventoryIds.includes(inventoryRecord._id)}
									on:change={() => toggleInventorySelection(inventoryRecord._id)}
									class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
								/>
							</div>

							<!-- inventoryRecord Item Component - Now takes full remaining width -->
							<div class="flex-grow py-1">
								<InventoryCard item={inventoryRecord} />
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

							// Clear selections when changing pages
							selectedInventoryIds.set([]);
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

							// Clear selections when changing pages
							selectedInventoryIds.set([]);
						}}
					/>
				</div>
			{/if}
		</div>
	{/if}
</div>
