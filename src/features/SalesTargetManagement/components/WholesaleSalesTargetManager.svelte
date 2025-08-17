<script>
	import {
		wholesaleSalesTargetList,
		isWholesaleSalesTargetLoading,
		selectedWholesaleSalesTarget,
		paginationData,
		modalStatus,
		updateModalStatus,
		setSelectedWholesaleSalesTarget,
		handleDeleteWholesaleSalesTarget,
		fetchWholesaleSalesTarget
	} from '../viewmodels/WholesaleSalesTargetManagerViewModel';
	import { writable, get } from 'svelte/store';

	import WholesaleSalesTargetFilter from './WholesaleSalesTargetFilter.svelte';
	import WholesaleSalesTargetForm from './WholesaleSalesTargetForm.svelte';
	import WholesaleSalesTargetItem from './WholesaleSalesTargetItem.svelte';
	import ExcelWholesaleSalesTargetExport from './ExcelWholesaleSalesTargetExport.svelte';
	import DeleteWholesaleSalesTargetContent from './DeleteWholesaleSalesTargetContent.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import Modal from '$lib/components/Modal.svelte';

	import { slide, fade } from 'svelte/transition';
	import { onMount } from 'svelte';

	const selectedWholesaleSalesTargetIds = writable([]);
	const filters = writable({});

	function toggleSelectAll() {
		// If all items are already selected, deselect all
		if (
			$selectedWholesaleSalesTargetIds.length === $wholesaleSalesTargetList.length &&
			$wholesaleSalesTargetList.length > 0
		) {
			selectedWholesaleSalesTargetIds.set([]);
		} else {
			// Otherwise, select all items
			const allIds = $wholesaleSalesTargetList.map(
				(wholesaleSalesTarget) => wholesaleSalesTarget._id
			);
			selectedWholesaleSalesTargetIds.set(allIds);
		}
	}

	function toggleWholesaleSalesTargetSelection(id) {
		// Check if the ID is already in the selected list
		if ($selectedWholesaleSalesTargetIds.includes(id)) {
			// If yes, remove it (deselect)
			selectedWholesaleSalesTargetIds.update((ids) =>
				ids.filter((existingId) => existingId !== id)
			);
		} else {
			// If not, add it (select)
			selectedWholesaleSalesTargetIds.update((ids) => [...ids, id]);
		}
	}

	// Function to check if all Journeys are selected
	$: isAllSelected =
		$wholesaleSalesTargetList.length > 0 &&
		$selectedWholesaleSalesTargetIds.length === $wholesaleSalesTargetList.length;

	// Function to check if some Journeys are selected but not all
	$: isPartiallySelected =
		$selectedWholesaleSalesTargetIds.length > 0 &&
		$selectedWholesaleSalesTargetIds.length < $wholesaleSalesTargetList.length;

	// Handle filter changes more efficiently
	function handleFilterChange(event) {
		const newFilters = { ...get(filters), ...event.detail };
		console.log(newFilters);
		filters.set(newFilters);

		// Reset pagination when filters change
		if (JSON.stringify(event.detail) !== '{}') {
			paginationData.update((data) => ({
				...data,
				currentPage: 1
			}));
		}

		fetchWholesaleSalesTarget(newFilters);
		selectedWholesaleSalesTargetIds.set([]);
	}

	onMount(async () => {
		fetchWholesaleSalesTarget();
	});
</script>

{#if !$modalStatus.create && !$modalStatus.update && !$modalStatus.delete}
	<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
		<!-- Attractive Header -->
		<div class="mb-8 text-center">
			<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
				Sales Target Manager (Wholesale)
			</h1>
			<p class="mx-auto max-w-3xl text-xl text-gray-600">
				Assign, review and update your wholesale sales targets
			</p>
		</div>
		<div class="mb-6 flex justify-center">
			<button
				on:click={() => updateModalStatus('create', true)}
				class="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 text-lg font-semibold text-white shadow-lg transition-all hover:scale-105 hover:from-blue-600 hover:to-indigo-700 focus:outline-none"
			>
				+ Create New Sales Target (Wholesale)
			</button>
		</div>

		<!-- Filter Section with Modern Design -->
		<div class="mb-6" transition:slide>
			<WholesaleSalesTargetFilter
				on:filterChange={(event) => {
					handleFilterChange(event);
				}}
			/>
		</div>

		<!-- Loading Indicator -->
		{#if $isWholesaleSalesTargetLoading}
			<div
				class="flex flex-col items-center justify-center py-12"
				transition:fade={{ duration: 200 }}
			>
				<div class="mb-4 h-12 w-12 animate-spin rounded-full border-t-4 border-blue-500"></div>
				<p class="text-lg text-gray-600">Loading Wholesale Sales Target Data...</p>
			</div>
		{:else}
			<!-- Export Actions Row - Improved Layout -->
			<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
				<!-- Selection Counter and Select All -->
				<div class="flex items-center space-x-3">
					{#if $wholesaleSalesTargetList.length > 0}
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

						{#if $selectedWholesaleSalesTargetIds.length > 0}
							<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
								{$selectedWholesaleSalesTargetIds.length} Sales Targets {$selectedWholesaleSalesTargetIds.length ===
								1
									? ''
									: 's'} selected
							</span>
						{/if}
					{/if}
				</div>

				<ExcelWholesaleSalesTargetExport
					wholesaleSalesTargetList={$wholesaleSalesTargetList}
					isWholesaleTargetLoading={$isWholesaleSalesTargetLoading}
					selectedWholesaleSalesTargetIds={$selectedWholesaleSalesTargetIds}
					disabled={$isWholesaleSalesTargetLoading || $selectedWholesaleSalesTargetIds.length === 0}
				/>
			</div>
			<!-- Wholesale Sales Target List Section - Improved Layout -->
			<div class="space-y-4">
				{#if $wholesaleSalesTargetList.length === 0}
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
						<h3 class="mb-2 text-xl font-medium text-gray-900">
							No Wholesale Sales Target records found
						</h3>
						<p class="mb-6 text-base text-gray-600">
							Try adjusting your filters or selecting a different date range.
						</p>
					</div>
				{:else}
					<div class="space-y-4">
						{#each $wholesaleSalesTargetList as salesTarget, index (salesTarget._id)}
							<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
								<!-- Checkbox for Sales Target selection - Better aligned -->
								<div class="self-start py-5 pr-2 pl-4">
									<input
										type="checkbox"
										checked={$selectedWholesaleSalesTargetIds.includes(salesTarget._id)}
										on:change={() => toggleWholesaleSalesTargetSelection(salesTarget._id)}
										class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
									/>
								</div>

								<!-- Wholesale Sales Target Item Component - Now takes full remaining width -->
								<div class="flex-grow py-1">
									<WholesaleSalesTargetItem
										{salesTarget}
										on:delete={(event) => {
											setSelectedWholesaleSalesTarget(event.detail);
											updateModalStatus('delete', true);
										}}
									/>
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

								fetchWholesaleSalesTarget(newFilters);

								// Clear selections when changing pages
								$selectedWholesaleSalesTargetIds.set([]);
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

								fetchWholesaleSalesTarget(newFilters);

								// Clear selections when changing pages
								$selectedWholesaleSalesTargetIds.set([]);
							}}
						/>
					</div>
				{/if}
			</div>
		{/if}
	</div>
{/if}

{#if $modalStatus.create}
	<WholesaleSalesTargetForm on:close={() => updateModalStatus('create', false)} />
{/if}

<Modal
	isOpen={$modalStatus.delete}
	on:close={() => {
		updateModalStatus('delete', false);
	}}
>
	<DeleteWholesaleSalesTargetContent
		salesTarget={$selectedWholesaleSalesTarget}
		on:confirm={(event) => {
			handleDeleteWholesaleSalesTarget(event.detail);
		}}
	/>
</Modal>
