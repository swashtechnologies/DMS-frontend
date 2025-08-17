<script>
	import { onMount } from 'svelte';
	import { writable } from 'svelte/store';
	import { fade, slide } from 'svelte/transition';
	import Pagination from '$lib/components/Pagination.svelte';
	import SCAReportFilter from './SCAReportFilter.svelte';
	import {
		isSCAReportLoading,
		SCAReportList,
		paginationData
	} from '../viewmodels/SCAReportManagerViewModel';
	import ExcelSCAExport from './ExcelSCAExport.svelte';
	import SCAReportItem from './SCAReportItem.svelte';

	import { handleSCAReportList } from '../viewmodels/SCAReportManagerViewModel';
	const selectedSCAReportIds = writable([]);

	function toggleSelectAll() {
		// If all items are already selected, deselect all
		if ($selectedSCAReportIds.length === $SCAReportList.length && $SCAReportList.length > 0) {
			selectedSCAReportIds.set([]);
		} else {
			// Otherwise, select all items
			const allIds = $SCAReportList.map((SCAReport) => SCAReport._id);
			selectedSCAReportIds.set(allIds);
		}
	}

	function toggleSCAReportSelection(id) {
		// Check if the ID is already in the selected list
		if ($selectedSCAReportIds.includes(id)) {
			// If yes, remove it (deselect)
			selectedSCAReportIds.update((ids) => ids.filter((existingId) => existingId !== id));
		} else {
			// If not, add it (select)
			selectedSCAReportIds.update((ids) => [...ids, id]);
		}
	}
</script>

<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
	<!-- Attractive Header -->
	<div class="mb-8 text-center">
		<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
			Fundamentals Tracker
		</h1>
		<p class="mx-auto max-w-3xl text-xl text-gray-600">View your fundamentals</p>
	</div>
	<!-- Filter Section with Modern Design -->
	<div class="mb-6" transition:slide>
		<SCAReportFilter on:reset={() => SCAReportList.set([])} on:filterChange={(e) => handleSCAReportList(e.detail)} />
	</div>
	<!-- Loading Indicator -->
	{#if $isSCAReportLoading}
		<div class="flex flex-col items-center justify-center py-12" transition:fade>
			<div class="mb-4 h-12 w-12 animate-spin rounded-full border-t-4 border-blue-500"></div>
			<p class="text-lg text-gray-600">Loading Sales Callage Attendance Data...</p>
		</div>
	{:else}
		<!-- Export Actions Row - Improved Layout -->
		<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
			<!-- Selection Counter and Select All -->
			<div class="flex items-center space-x-3">
				{#if $SCAReportList.length > 0}
					<label class="flex items-center">
						<input
							type="checkbox"
							checked={$selectedSCAReportIds.length === $SCAReportList.length &&
								$SCAReportList.length > 0}
							on:change={toggleSelectAll}
							class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
						/>
						<span class="ml-2 font-medium text-gray-700">Select All</span>
					</label>

					{#if $selectedSCAReportIds.length > 0}
						<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
							{$selectedSCAReportIds.length} SCAReport{$selectedSCAReportIds.length === 1 ? '' : 's'} selected
						</span>
					{/if}
				{/if}
			</div>

			<ExcelSCAExport
				selectedSCAReportIds={$selectedSCAReportIds}
				SCAReportList={$SCAReportList}
				isSCAReportLoading={$isSCAReportLoading}
				disabled={$selectedSCAReportIds.length === 0 ||
					$SCAReportList.length === 0 ||
					$isSCAReportLoading}
			/>
		</div>
		<!-- SCAReport List Section - Improved Layout -->
		<div class="space-y-4">
			{#if $SCAReportList.length === 0}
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
					<h3 class="mb-2 text-xl font-medium text-gray-900">No SCAReport records found</h3>
					<p class="mb-6 text-base text-gray-600">
						Try adjusting your filters or selecting a different date range.
					</p>
				</div>
			{:else}
				<div class="space-y-4" transition:fade>
					{#each $SCAReportList as SCAReport, index}
						<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
							<!-- Checkbox for SCAReport selection - Better aligned -->
							<div class="self-start py-5 pr-2 pl-4">
								<input
									type="checkbox"
									checked={$selectedSCAReportIds.includes(SCAReport._id)}
									on:change={() => toggleSCAReportSelection(SCAReport._id)}
									class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
								/>
							</div>

							<!-- SCAReport Item Component - Now takes full remaining width -->
							<div class="flex-grow py-1">
								<SCAReportItem reportItem={SCAReport} />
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
								// Refresh SCAReport data for the new page
							}}
						/>
					</div>
				{/if}
			{/if}
		</div>
	{/if}
</div>
