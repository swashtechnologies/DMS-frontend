<script>
	import { onMount } from 'svelte';
	import { writable } from 'svelte/store';
	import { fade, slide } from 'svelte/transition';
	import Pagination from '$lib/components/Pagination.svelte';
	import WholesaleSCAReportFilter from './WholesaleSCAReportFilter.svelte';
	import {
		isWholesaleSCAReportLoading,
		WholesaleSCAReportList,
		paginationData
	} from '../viewmodels/WholesaleSCAReportManagerViewModel';
	import WholesaleExcelSCAExport from './WholesaleExcelSCAExport.svelte';
	import WholesaleSCAReportItem from './WholesaleSCAReportItem.svelte';

	import { handleWholesaleSCAReportList } from '../viewmodels/WholesaleSCAReportManagerViewModel';
	const selectedWholesaleSCAReportIds = writable([]);

	function toggleSelectAll() {
		// If all items are already selected, deselect all
		if ($selectedWholesaleSCAReportIds.length === $WholesaleSCAReportList.length && $WholesaleSCAReportList.length > 0) {
			selectedWholesaleSCAReportIds.set([]);
		} else {
			// Otherwise, select all items
			const allIds = $WholesaleSCAReportList.map((WholesaleSCAReport) => WholesaleSCAReport._id);
			selectedWholesaleSCAReportIds.set(allIds);
		}
	}

	function toggleWholesaleSCAReportSelection(id) {
		// Check if the ID is already in the selected list
		if ($selectedWholesaleSCAReportIds.includes(id)) {
			// If yes, remove it (deselect)
			selectedWholesaleSCAReportIds.update((ids) => ids.filter((existingId) => existingId !== id));
		} else {
			// If not, add it (select)
			selectedWholesaleSCAReportIds.update((ids) => [...ids, id]);
		}
	}
</script>

<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
	<!-- Attractive Header -->
	<div class="mb-8 text-center">
		<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
			Fundamentals Tracker(Wholesale)
		</h1>
		<p class="mx-auto max-w-3xl text-xl text-gray-600">View your wholesale fundamentals</p>
	</div>
	<!-- Filter Section with Modern Design -->
	<div class="mb-6" transition:slide>
		<WholesaleSCAReportFilter on:reset={() => WholesaleSCAReportList.set([])} on:filterChange={(e) => handleWholesaleSCAReportList(e.detail)} />
	</div>
	<!-- Loading Indicator -->
	{#if $isWholesaleSCAReportLoading}
		<div class="flex flex-col items-center justify-center py-12" transition:fade>
			<div class="mb-4 h-12 w-12 animate-spin rounded-full border-t-4 border-blue-500"></div>
			<p class="text-lg text-gray-600">Loading Sales Callage Attendance Data...</p>
		</div>
	{:else}
		<!-- Export Actions Row - Improved Layout -->
		<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
			<!-- Selection Counter and Select All -->
			<div class="flex items-center space-x-3">
				{#if $WholesaleSCAReportList.length > 0}
					<label class="flex items-center">
						<input
							type="checkbox"
							checked={$selectedWholesaleSCAReportIds.length === $WholesaleSCAReportList.length &&
								$WholesaleSCAReportList.length > 0}
							on:change={toggleSelectAll}
							class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
						/>
						<span class="ml-2 font-medium text-gray-700">Select All</span>
					</label>

					{#if $selectedWholesaleSCAReportIds.length > 0}
						<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
							{$selectedWholesaleSCAReportIds.length} WholesaleSCAReport{$selectedWholesaleSCAReportIds.length === 1 ? '' : 's'} selected
						</span>
					{/if}
				{/if}
			</div>

			<WholesaleExcelSCAExport
				selectedWholesaleSCAReportIds={$selectedWholesaleSCAReportIds}
				WholesaleSCAReportList={$WholesaleSCAReportList}
				isWholesaleSCAReportLoading={$isWholesaleSCAReportLoading}
				disabled={$selectedWholesaleSCAReportIds.length === 0 ||
					$WholesaleSCAReportList.length === 0 ||
					$isWholesaleSCAReportLoading}
			/>
		</div>
		<!-- WholesaleSCAReport List Section - Improved Layout -->
		<div class="space-y-4">
			{#if $WholesaleSCAReportList.length === 0}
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
					<h3 class="mb-2 text-xl font-medium text-gray-900">No WholesaleSCAReport records found</h3>
					<p class="mb-6 text-base text-gray-600">
						Try adjusting your filters or selecting a different date range.
					</p>
				</div>
			{:else}
				<div class="space-y-4" transition:fade>
					{#each $WholesaleSCAReportList as WholesaleSCAReport, index}
						<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
							<!-- Checkbox for WholesaleSCAReport selection - Better aligned -->
							<div class="self-start py-5 pr-2 pl-4">
								<input
									type="checkbox"
									checked={$selectedWholesaleSCAReportIds.includes(WholesaleSCAReport._id)}
									on:change={() => toggleWholesaleSCAReportSelection(WholesaleSCAReport._id)}
									class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
								/>
							</div>

							<!-- WholesaleSCAReport Item Component - Now takes full remaining width -->
							<div class="flex-grow py-1">
								<WholesaleSCAReportItem reportItem={WholesaleSCAReport} />
							</div>
						</div>
					{/each}
				</div>

				<!-- Pagination Component - Add if needed -->
				{#if $paginationData.totalPages >= 1}
					<div class="mt-6">
						<Pagination
							currentPage={$paginationData.currentPage}
							totalPages={$paginationData.totalPages}
							onPageChange={(page) => {
								paginationData.update((data) => ({ ...data, currentPage: page }));
								// Refresh WholesaleSCAReport data for the new page
							}}
						/>
					</div>
				{/if}
			{/if}
		</div>
	{/if}
</div>
