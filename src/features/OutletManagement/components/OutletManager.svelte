<script>
	import { onMount } from 'svelte';
	import { writable, get } from 'svelte/store';
	import { slide } from 'svelte/transition';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import OutletFilter from './OutletFilter.svelte';
	import {
		outletList,
		isOutletsLoading,
		paginationData
	} from '../viewmodels/OutletManagerViewModel';
	import { handleOutletList, handleOutletDelete } from '../viewmodels/OutletManagerViewModel';
	import ExcelOutletExport from './ExcelOutletExport.svelte';
	import { fade } from 'svelte/transition';
	import OutletItem from './OutletItem.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	

	const selectedOutletIds = writable([]);
	const filters = writable({});

	// Initialize outlet list on component mount
	onMount(() => {
		handleOutletList(get(filters));
	});

	function toggleSelectAll() {
		// If all items are already selected, deselect all
		if ($selectedOutletIds.length === $outletList.length && $outletList.length > 0) {
			selectedOutletIds.set([]);
		} else {
			// Otherwise, select all items
			const allIds = $outletList.map((outlet) => outlet._id);
			selectedOutletIds.set(allIds);
		}
	}

	function toggleOutletSelection(id) {
		// Check if the ID is already in the selected list
		if ($selectedOutletIds.includes(id)) {
			// If yes, remove it (deselect)
			selectedOutletIds.update((ids) => ids.filter((existingId) => existingId !== id));
		} else {
			// If not, add it (select)
			selectedOutletIds.update((ids) => [...ids, id]);
		}
	}

	// Function to check if all outlets are selected
	$: isAllSelected = $outletList.length > 0 && $selectedOutletIds.length === $outletList.length;

	// Function to check if some outlets are selected but not all
	$: isPartiallySelected =
		$selectedOutletIds.length > 0 && $selectedOutletIds.length < $outletList.length;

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

		handleOutletList(newFilters);
		selectedOutletIds.set([]);
	}
</script>

<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
	<!-- Attractive Header -->
	<div class="mb-8 text-center">
		<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
			Outlet Manager and Tracker
		</h1>
		<p class="mx-auto max-w-3xl text-xl text-gray-600">Manage and track your outlets</p>
	</div>

	<!-- Filter Section with Modern Design -->
	<div class="mb-6" transition:slide>
		<OutletFilter
			on:filterChange={(e) => {
				handleFilterChange(e);
			}}
			on:reset={handleFilterChange}
			currentUser={$userStore}
		/>
	</div>
	<!-- Loading Indicator -->
	{#if $isOutletsLoading}
		<div
			class="flex flex-col items-center justify-center py-12"
			transition:fade={{ duration: 200 }}
		>
			<div class="mb-4 h-12 w-12 animate-spin rounded-full border-t-4 border-blue-500"></div>
			<p class="text-lg text-gray-600">Loading Outlet Data...</p>
		</div>
	{:else}
		<!-- Export Actions Row - Improved Layout -->
		<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
			<!-- Selection Counter and Select All -->
			<div class="flex items-center space-x-3">
				{#if $outletList.length > 0}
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

					{#if $selectedOutletIds.length > 0}
						<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
							{$selectedOutletIds.length} outlet{$selectedOutletIds.length === 1 ? '' : 's'} selected
						</span>
					{/if}
				{/if}
			</div>

			<ExcelOutletExport
				OutletList={$outletList}
				isOutletLoading={$isOutletsLoading}
				selectedOutletIds={$selectedOutletIds}
				disabled={$isOutletsLoading || $selectedOutletIds.length === 0}
			/>
		</div>
		<!-- outlet List Section - Improved Layout -->
		<div class="space-y-4">
			{#if $outletList.length === 0}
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
					<h3 class="mb-2 text-xl font-medium text-gray-900">No outlet records found</h3>
					<p class="mb-6 text-base text-gray-600">
						Try adjusting your filters or selecting a different date range.
					</p>
				</div>
			{:else}
				<div class="space-y-4">
					{#each $outletList as outlet, index (outlet._id)}
						<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
							<!-- Checkbox for outlet selection - Better aligned -->
							<div class="self-start py-5 pr-2 pl-4">
								<input
									type="checkbox"
									checked={$selectedOutletIds.includes(outlet._id)}
									on:change={() => toggleOutletSelection(outlet._id)}
									class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
								/>
							</div>

							<!-- outlet Item Component - Now takes full remaining width -->
							<div class="flex-grow py-1">
								<OutletItem onDelete={handleOutletDelete} {outlet} />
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

							// Fetch outlets with updated filters
							handleOutletList(newFilters);

							// Clear selections when changing pages
							selectedOutletIds.set([]);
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
							
							// Fetch outlets with updated filters
							handleOutletList(newFilters);

							// Clear selections when changing pages
							selectedOutletIds.set([]);
						}}
					/>
				</div>
			{/if}
		</div>
	{/if}
</div>
