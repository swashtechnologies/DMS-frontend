<script>
	import { writable } from 'svelte/store';
	import { fade, slide } from 'svelte/transition';

	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { onMount } from 'svelte';
	import OutletVisitFilter from './OutletVisitFilter.svelte';
    import OutletVisitItem from './OutletVisitItem.svelte';
    import ExcelOutletVisitExport from './ExcelOutletVisitExport.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { addToast } from '$lib/viewmodels/ToastViewModel';

	import {
		fetchFilteredOutletVisits,
		paginationData,
		outletVisitList,
		isOutletVisitLoading
	} from '../viewmodels/OutletVisitViewModel';

	// Enhanced filter form with more comprehensive initial state
	const filters = writable({});

	const selectedOutletVisitIds = writable([]);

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

		fetchFilteredOutletVisits(newFilters);
		selectedOutletVisitIds.set([]);
	}

	// Handler for OutletVisit selection
	function toggleOutletVisitSelection(OutletVisitId) {
		selectedOutletVisitIds.update((ids) => {
			if (ids.includes(OutletVisitId)) {
				return ids.filter((id) => id !== OutletVisitId);
			} else {
				return [...ids, OutletVisitId];
			}
		});
	}

	// Select/deselect all OutletVisits
	function toggleSelectAll() {
		if ($selectedOutletVisitIds.length === $outletVisitList.length) {
			// Deselect all
			selectedOutletVisitIds.set([]);
		} else {
			// Select all
			selectedOutletVisitIds.set($outletVisitList.map((OutletVisit) => OutletVisit._id));
		}
	}


    // Lifecycle method to initialize data
	onMount(async () => {
		try {
			await fetchFilteredOutletVisits();
		} catch (error) {
			console.error('Failed to initialize Outlet Visit Report:', error);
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
			Outlet Visit Reports
		</h1>
		<p class="mx-auto max-w-3xl text-xl text-gray-600">
			View Reports of your Personnel Outlet Visits
		</p>
	</div>

	<!-- Filter Section with Modern Design -->
	<div class="mb-6" transition:slide>
		<OutletVisitFilter
			on:reset={() => {
				filters.set({});
				paginationData.update((data) => ({
					...data,
					currentPage: 1
				}));
				selectedOutletVisitIds.set([]);
				fetchFilteredOutletVisits();
			}}
			on:filterChange={(event) => {
				console.log(event.detail);
				handleFilterChange(event);
			}}
			class="rounded-lg bg-white p-4 shadow-md"
		/>
	</div>

	<!-- Loading Indicator -->
	{#if $isOutletVisitLoading}
		<div class="flex flex-col items-center justify-center py-12" transition:fade>
			<div
				class="boutletVisit-t-4 boutletVisit-blue-500 mb-4 h-12 w-12 animate-spin rounded-full"
			></div>
			<p class="text-lg text-gray-600">Loading Outlet Visits...</p>
		</div>
	{:else}
		<!-- Export Actions Row - Improved Layout -->
		<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
			<!-- Selection Counter and Select All -->
			<div class="flex items-center space-x-3">
				{#if $outletVisitList.length > 0}
					<label class="flex items-center">
						<input
							type="checkbox"
							checked={$selectedOutletVisitIds.length === $outletVisitList.length &&
								$outletVisitList.length > 0}
							on:change={toggleSelectAll}
							class="boutletVisit-gray-300 h-5 w-5 rounded text-blue-600 focus:ring-blue-500"
						/>
						<span class="ml-2 font-medium text-gray-700">Select All</span>
					</label>

					{#if $selectedOutletVisitIds.length > 0}
						<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
							{$selectedOutletVisitIds.length} outletVisit{$selectedOutletVisitIds.length === 1
								? ''
								: 's'} selected
						</span>
					{/if}
				{/if}
			</div>

			<!-- Excel Export Component - More Prominent -->
            <ExcelOutletVisitExport
                selectedOutletVisitIds={$selectedOutletVisitIds}
                disabled={$isOutletVisitLoading || $outletVisitList.length === 0}
                on:exported={handleExportComplete}
            />

		</div>

		<!-- outletVisits List Section - Improved Layout -->
		<div class="space-y-4">
			{#if $outletVisitList.length === 0}
				<!-- Empty state remains the same -->
			{:else}
				<div class="space-y-4" transition:fade>
					{#each $outletVisitList as outletVisit (outletVisit._id)}
						<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
							<!-- Checkbox for outletVisit selection - Better aligned -->
							<div class="self-start py-5 pr-2 pl-4">
								<input
									type="checkbox"
									checked={$selectedOutletVisitIds.includes(outletVisit._id)}
									on:change={() => toggleoutletVisitSelection(outletVisit._id)}
									class="boutletVisit-gray-300 h-5 w-5 rounded text-blue-600 focus:ring-blue-500"
								/>
							</div>

							<!-- outletVisit Item Component - Now takes full remaining width -->
							<div class="flex-grow py-1">
								<OutletVisitItem visitData={outletVisit} />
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
