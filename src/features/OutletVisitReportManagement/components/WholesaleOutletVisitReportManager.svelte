<script>
	import { writable } from 'svelte/store';
	import { fade, slide } from 'svelte/transition';

	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { onMount } from 'svelte';
	import WholesaleOutletVisitFilter from './WholesaleOutletVisitFilter.svelte';
    import WholesaleOutletVisitItem from './WholesaleOutletVisitItem.svelte';
    import ExcelWholesaleOutletVisitExport from './ExcelWholesaleOutletVisitExport.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { addToast } from '$lib/viewmodels/ToastViewModel';

	import {
		fetchFilteredWholesaleOutletVisits,
		paginationData,
		wholesaleOutletVisitList,
		isWholesaleOutletVisitLoading
	} from '../viewmodels/WholesaleOutletVisitViewModel';

	// Enhanced filter form with more comprehensive initial state
	const filters = writable({});

	const selectedWholesaleOutletVisitIds = writable([]);

	// Handle filter changes more efficiently
	function handleFilterChange(event) {
		const newFilters = { ...$filters, ...event.detail };
		filters.set(newFilters);

		// Reset pagination when filters change
		if (JSON.stringify(event.detail) !== '{}') {
			paginationData.update((data) => ({
				...data,
				currentPage: 1
			}));
		}

		fetchFilteredWholesaleOutletVisits(newFilters);
		selectedWholesaleOutletVisitIds.set([]);
	}

	// Handler for WholesaleOutletVisit selection
	function toggleWholesaleOutletVisitSelection(WholesaleOutletVisitId) {
		selectedWholesaleOutletVisitIds.update((ids) => {
			if (ids.includes(WholesaleOutletVisitId)) {
				return ids.filter((id) => id !== WholesaleOutletVisitId);
			} else {
				return [...ids, WholesaleOutletVisitId];
			}
		});
	}

	// Select/deselect all WholesaleOutletVisits
	function toggleSelectAll() {
		if ($selectedWholesaleOutletVisitIds.length === $wholesaleOutletVisitList.length) {
			// Deselect all
			selectedWholesaleOutletVisitIds.set([]);
		} else {
			// Select all
			selectedWholesaleOutletVisitIds.set($wholesaleOutletVisitList.map((WholesaleOutletVisit) => WholesaleOutletVisit._id));
		}
	}


    // Lifecycle method to initialize data
	onMount(async () => {
		try {
			await fetchFilteredWholesaleOutletVisits();
		} catch (error) {
			console.error('Failed to initialize WholesaleOutlet Visit Report:', error);
		}
	});

	// Handle export completion
	function handleExportComplete(e) {
		console.log('Export completed for:', e.detail);
		// Optional: Show success notification
	}
</script>

<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
	<!-- Attractive Header -->
	<div class="mb-8 text-center">
		<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
			Wholesale Outlet Visit Reports
		</h1>
		<p class="mx-auto max-w-3xl text-xl text-gray-600">
			View Reports of your Personnel Wholesale Outlet Visits
		</p>
	</div>

	<!-- Filter Section with Modern Design -->
	<div class="mb-6" transition:slide>
		<WholesaleOutletVisitFilter
			on:reset={() => {
				filters.set({});
				paginationData.update((data) => ({
					...data,
					currentPage: 1
				}));
				selectedWholesaleOutletVisitIds.set([]);
				fetchFilteredWholesaleOutletVisits();
			}}
			on:filterChange={(event) => {
				console.log(event.detail);
				handleFilterChange(event);
			}}
			class="rounded-lg bg-white p-4 shadow-md"
		/>
	</div>

	<!-- Loading Indicator -->
	{#if $isWholesaleOutletVisitLoading}
		<div class="flex flex-col items-center justify-center py-12" transition:fade>
			<div
				class="bWholesaleOutletVisit-t-4 bWholesaleOutletVisit-blue-500 mb-4 h-12 w-12 animate-spin rounded-full"
			></div>
			<p class="text-lg text-gray-600">Loading Wholesale Outlet Visits...</p>
		</div>
	{:else}
		<!-- Export Actions Row - Improved Layout -->
		<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
			<!-- Selection Counter and Select All -->
			<div class="flex items-center space-x-3">
				{#if $wholesaleOutletVisitList.length > 0}
					<label class="flex items-center">
						<input
							type="checkbox"
							checked={$selectedWholesaleOutletVisitIds.length === $wholesaleOutletVisitList.length &&
								$wholesaleOutletVisitList.length > 0}
							on:change={toggleSelectAll}
							class="bWholesaleOutletVisit-gray-300 h-5 w-5 rounded text-blue-600 focus:ring-blue-500"
						/>
						<span class="ml-2 font-medium text-gray-700">Select All</span>
					</label>

					{#if $selectedWholesaleOutletVisitIds.length > 0}
						<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
							{$selectedWholesaleOutletVisitIds.length} Wholesale Outlet Visit{$selectedWholesaleOutletVisitIds.length === 1
								? ''
								: 's'} selected
						</span>
					{/if}
				{/if}
			</div>

			<!-- Excel Export Component - More Prominent -->
            <ExcelWholesaleOutletVisitExport
                selectedWholesaleOutletVisitIds={$selectedWholesaleOutletVisitIds}
                disabled={$isWholesaleOutletVisitLoading || $wholesaleOutletVisitList.length === 0}
                on:exported={handleExportComplete}
            />

		</div>

		<!-- WholesaleOutletVisits List Section - Improved Layout -->
		<div class="space-y-4">
			{#if $wholesaleOutletVisitList.length === 0}
				<!-- Empty state remains the same -->
			{:else}
				<div class="space-y-4" transition:fade>
					{#each $wholesaleOutletVisitList as WholesaleOutletVisit (WholesaleOutletVisit._id)}
						<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
							<!-- Checkbox for WholesaleOutletVisit selection - Better aligned -->
							<div class="self-start py-5 pr-2 pl-4">
								<input
									type="checkbox"
									checked={$selectedWholesaleOutletVisitIds.includes(WholesaleOutletVisit._id)}
									on:change={() => toggleWholesaleOutletVisitSelection(WholesaleOutletVisit._id)}
									class="bWholesaleOutletVisit-gray-300 h-5 w-5 rounded text-blue-600 focus:ring-blue-500"
								/>
							</div>

							<!-- WholesaleOutletVisit Item Component - Now takes full remaining width -->
							<div class="flex-grow py-1">
								<WholesaleOutletVisitItem visitData={WholesaleOutletVisit} />
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Pagination Section -->
		<div class="mt-8 flex justify-center">
			<Pagination
				pagination={$paginationData}
				on:pageChange={(event) => {
					console.log(event.detail);
					handleFilterChange(event);
				}}
			/>
		</div>
	{/if}
</div>
