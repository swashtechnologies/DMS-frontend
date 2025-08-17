<script>
	import { onMount } from 'svelte';
	import { writable, get } from 'svelte/store';
	import { slide, fade } from 'svelte/transition';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import JourneyFilter from './JourneyFilter.svelte';
	import CreatePersonalJourney from './CreatePersonalJourney.svelte';
	import UpdatePersonalJourney from './UpdatePersonalJourney.svelte';
	import ExcelJourneyExport from './ExcelJourneyExport.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import JourneyItem from './JourneyItem.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import DeleteJourneyContent from './DeleteJourneyContent.svelte';

	import {
		isJourneyLoading,
		modalStatus,
		updateModalStatus,
		handleCreateJourney,
		handleUpdateJourney,
		handleDeleteJourney,
		handleFetchFilteredPersonalJourney,
		selectedJourney,
		setSelectedJourney,
		journeyList,
		paginationData
	} from '../viewmodels/JourneyManagerViewModel';

	const selectedJourneyIds = writable([]);
	const filters = writable({});

	function toggleSelectAll() {
		// If all items are already selected, deselect all
		if ($selectedJourneyIds.length === $journeyList.length && $journeyList.length > 0) {
			selectedJourneyIds.set([]);
		} else {
			// Otherwise, select all items
			const allIds = $journeyList.map((Journey) => Journey._id);
			selectedJourneyIds.set(allIds);
		}
	}

	function toggleJourneySelection(id) {
		// Check if the ID is already in the selected list
		if ($selectedJourneyIds.includes(id)) {
			// If yes, remove it (deselect)
			selectedJourneyIds.update((ids) => ids.filter((existingId) => existingId !== id));
		} else {
			// If not, add it (select)
			selectedJourneyIds.update((ids) => [...ids, id]);
		}
	}

	// Function to check if all Journeys are selected
	$: isAllSelected = $journeyList.length > 0 && $selectedJourneyIds.length === $journeyList.length;

	// Function to check if some Journeys are selected but not all
	$: isPartiallySelected =
		$selectedJourneyIds.length > 0 && $selectedJourneyIds.length < $journeyList.length;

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

		handleFetchFilteredPersonalJourney(newFilters);

		//handlejourneyList(newFilters);
		selectedJourneyIds.set([]);
	}
	onMount(async () => {
		handleFetchFilteredPersonalJourney();
	});
</script>

{#if !$modalStatus.create && !$modalStatus.update && !$modalStatus.delete}
	<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
		<!-- Attractive Header -->
		<div class="mb-8 text-center">
			<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
				Journey Planner and Tracker
			</h1>
			<p class="mx-auto max-w-3xl text-xl text-gray-600">Manage and track your Journeys</p>
		</div>

		<!-- Create Journey Button -->
		{#if $userStore.role === 'STL' || $userStore.role === 'ASM'}
			<div class="mb-6 flex justify-center">
				<button
					on:click={() => updateModalStatus('create', true)}
					class="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 text-lg font-semibold text-white shadow-lg transition-all hover:scale-105 hover:from-blue-600 hover:to-indigo-700 focus:outline-none"
				>
					+ Create New Journey
				</button>
			</div>
		{/if}

		<!-- Filter Section with Modern Design -->
		<div class="mb-6" transition:slide>
			<JourneyFilter
				on:filterChange={(e) => {
					handleFilterChange(e);
				}}
				on:reset={handleFilterChange}
				currentUser={$userStore}
			/>
		</div>

		<!-- Loading Indicator -->
		{#if $isJourneyLoading}
			<div
				class="flex flex-col items-center justify-center py-12"
				transition:fade={{ duration: 200 }}
			>
				<div class="mb-4 h-12 w-12 animate-spin rounded-full border-t-4 border-blue-500"></div>
				<p class="text-lg text-gray-600">Loading Personal Journey Data...</p>
			</div>
		{:else}
			<!-- Export Actions Row - Improved Layout -->
			<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
				<!-- Selection Counter and Select All -->
				<div class="flex items-center space-x-3">
					{#if $journeyList.length > 0}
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

						{#if $selectedJourneyIds.length > 0}
							<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
								{$selectedJourneyIds.length} Journey{$selectedJourneyIds.length === 1 ? '' : 's'} selected
							</span>
						{/if}
					{/if}
				</div>

				<ExcelJourneyExport
					journeyList={$journeyList}
					isJourneyLoading={$isJourneyLoading}
					selectedJourneyIds={$selectedJourneyIds}
					disabled={$isJourneyLoading || $selectedJourneyIds.length === 0}
				/>
			</div>
			<!-- Journey List Section - Improved Layout -->
			<div class="space-y-4">
				{#if $journeyList.length === 0}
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
						<h3 class="mb-2 text-xl font-medium text-gray-900">No Journey records found</h3>
						<p class="mb-6 text-base text-gray-600">
							Try adjusting your filters or selecting a different date range.
						</p>
					</div>
				{:else}
					<div class="space-y-4">
						{#each $journeyList as Journey, index (Journey._id)}
							<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
								<!-- Checkbox for Journey selection - Better aligned -->
								<div class="self-start py-5 pr-2 pl-4">
									<input
										type="checkbox"
										checked={$selectedJourneyIds.includes(Journey._id)}
										on:change={() => toggleJourneySelection(Journey._id)}
										class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
									/>
								</div>

								<!-- Journey Item Component - Now takes full remaining width -->
								<div class="flex-grow py-1">
									<JourneyItem
										on:update={(selectedJourney) => {
											setSelectedJourney(selectedJourney.detail);
											updateModalStatus('update', true);
										}}
										on:delete={(selectedJourney) => {
											console.log('Selected journey', selectedJourney.detail);
											setSelectedJourney(selectedJourney.detail);
											updateModalStatus('delete', true);
										}}
										journeyItem={Journey}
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

								// Fetch Journeys with updated filters
								handlejourneyList(newFilters);

								// Clear selections when changing pages
								selectedJourneyIds.set([]);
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

								// Fetch Journeys with updated filters
								handlejourneyList(newFilters);

								// Clear selections when changing pages
								selectedJourneyIds.set([]);
							}}
						/>
					</div>
				{/if}
			</div>
		{/if}
	</div>
{/if}

{#if $modalStatus.create}
	<CreatePersonalJourney
		on:submit={(event) => handleCreateJourney(event.detail)}
		on:close={() => updateModalStatus('create', false)}
	/>
{/if}

{#if $modalStatus.update}
	<UpdatePersonalJourney
		on:submit={(event) => handleUpdateJourney(event.detail)}
		existingData={$selectedJourney}
		on:close={() => updateModalStatus('update', false)}
	/>
{/if}

<Modal
	isOpen={$modalStatus.delete}
	on:close={() => {
		updateModalStatus('delete', false);
	}}
>
	<DeleteJourneyContent
		on:confirm={(event) => handleDeleteJourney(event.detail)}
		journey={$selectedJourney}
	/>
</Modal>
