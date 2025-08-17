<script>
	import { onMount } from 'svelte';
	import { writable, get } from 'svelte/store';
	import { slide } from 'svelte/transition';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import WholesaleOutletFilter from './WholesaleOutletFilter.svelte';
	import {
		WholesaleOutletList,
		isWholesaleOutletsLoading,
		paginationData
	} from '../viewmodels/WholesaleOutletManagerViewModel';
	import { handleWholesaleOutletList, handleWholesaleOutletDelete } from '../viewmodels/WholesaleOutletManagerViewModel';
	import ExcelWholesaleOutletExport from './ExcelWholesaleOutletExport.svelte';
	import { fade } from 'svelte/transition';
	import WholesaleOutletItem from './WholesaleOutletItem.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	

	const selectedWholesaleOutletIds = writable([]);
	const filters = writable({});

	// Initialize WholesaleOutlet list on component mount
	onMount(() => {
		handleWholesaleOutletList(get(filters));
	});

	function toggleSelectAll() {
		// If all items are already selected, deselect all
		if ($selectedWholesaleOutletIds.length === $WholesaleOutletList.length && $WholesaleOutletList.length > 0) {
			selectedWholesaleOutletIds.set([]);
		} else {
			// Otherwise, select all items
			const allIds = $WholesaleOutletList.map((WholesaleOutlet) => WholesaleOutlet._id);
			selectedWholesaleOutletIds.set(allIds);
		}
	}

	function toggleWholesaleOutletSelection(id) {
		// Check if the ID is already in the selected list
		if ($selectedWholesaleOutletIds.includes(id)) {
			// If yes, remove it (deselect)
			selectedWholesaleOutletIds.update((ids) => ids.filter((existingId) => existingId !== id));
		} else {
			// If not, add it (select)
			selectedWholesaleOutletIds.update((ids) => [...ids, id]);
		}
	}

	// Function to check if all WholesaleOutlets are selected
	$: isAllSelected = $WholesaleOutletList.length > 0 && $selectedWholesaleOutletIds.length === $WholesaleOutletList.length;

	// Function to check if some WholesaleOutlets are selected but not all
	$: isPartiallySelected =
		$selectedWholesaleOutletIds.length > 0 && $selectedWholesaleOutletIds.length < $WholesaleOutletList.length;

	// Handle filter changes more efficiently
	function handleFilterChange(event) {
		const newFilters = { ...get(filters), ...event.detail };
		filters.set(newFilters);

		// Reset pagination when filters change
		if (JSON.stringify(event.detail) !== '{}') {
			paginationData.update((data) => ({
				...data,
				currentPage: 1
			}));
		}

		handleWholesaleOutletList(newFilters);
		selectedWholesaleOutletIds.set([]);
	}
</script>

<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
	<!-- Attractive Header -->
	<div class="mb-8 text-center">
		<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
			Wholesale Outlet Manager and Tracker
		</h1>
		<p class="mx-auto max-w-3xl text-xl text-gray-600">Manage and track your Wholesale Outlets</p>
	</div>

	<!-- Filter Section with Modern Design -->
	<div class="mb-6" transition:slide>
		<WholesaleOutletFilter
			on:filterChange={(e) => {
				handleFilterChange(e);
			}}
			on:reset={handleFilterChange}
			currentUser={$userStore}
		/>
	</div>
	<!-- Loading Indicator -->
	{#if $isWholesaleOutletsLoading}
		<div
			class="flex flex-col items-center justify-center py-12"
			transition:fade={{ duration: 200 }}
		>
			<div class="mb-4 h-12 w-12 animate-spin rounded-full border-t-4 border-blue-500"></div>
			<p class="text-lg text-gray-600">Loading Wholesale Outlet Data...</p>
		</div>
	{:else}
		<!-- Export Actions Row - Improved Layout -->
		<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
			<!-- Selection Counter and Select All -->
			<div class="flex items-center space-x-3">
				{#if $WholesaleOutletList.length > 0}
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

					{#if $selectedWholesaleOutletIds.length > 0}
						<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
							{$selectedWholesaleOutletIds.length} WholesaleOutlet{$selectedWholesaleOutletIds.length === 1 ? '' : 's'} selected
						</span>
					{/if}
				{/if}
			</div>

			<ExcelWholesaleOutletExport
				WholesaleOutletList={$WholesaleOutletList}
				isWholesaleOutletLoading={$isWholesaleOutletsLoading}
				selectedWholesaleOutletIds={$selectedWholesaleOutletIds}
				disabled={$isWholesaleOutletsLoading || $selectedWholesaleOutletIds.length === 0}
			/>
		</div>
		<!-- WholesaleOutlet List Section - Improved Layout -->
		<div class="space-y-4">
			{#if $WholesaleOutletList.length === 0}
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
					<h3 class="mb-2 text-xl font-medium text-gray-900">No Wholesale Outlet records found</h3>
					<p class="mb-6 text-base text-gray-600">
						Try adjusting your filters or selecting a different date range.
					</p>
				</div>
			{:else}
				<div class="space-y-4">
					{#each $WholesaleOutletList as WholesaleOutlet, index (WholesaleOutlet._id)}
						<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
							<!-- Checkbox for WholesaleOutlet selection - Better aligned -->
							<div class="self-start py-5 pr-2 pl-4">
								<input
									type="checkbox"
									checked={$selectedWholesaleOutletIds.includes(WholesaleOutlet._id)}
									on:change={() => toggleWholesaleOutletSelection(WholesaleOutlet._id)}
									class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
								/>
							</div>

							<!-- WholesaleOutlet Item Component - Now takes full remaining width -->
							<div class="flex-grow py-1">
								<WholesaleOutletItem onDelete={handleWholesaleOutletDelete} outlet={WholesaleOutlet} />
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

							// Fetch WholesaleOutlets with updated filters
							handleWholesaleOutletList(newFilters);

							// Clear selections when changing pages
							selectedWholesaleOutletIds.set([]);
						}}
						on:pageChange={(event) => {
							// Create a new filters object with pagination details
							console.log(event.detail)
							const newFilters = {
								...get(filters),
								page: event.detail.page,
								limit: event.detail.limit
							};

							// Update stores in one go to avoid redundant API calls
							filters.set(newFilters);
							
							// Fetch WholesaleOutlets with updated filters
							handleWholesaleOutletList(newFilters);

							// Clear selections when changing pages
							selectedWholesaleOutletIds.set([]);
						}}
					/>
				</div>
			{/if}
		</div>
	{/if}
</div>
