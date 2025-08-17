<script>
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { writable } from 'svelte/store';
	import Modal from '$lib/components/Modal.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import DistributorInvoiceForm from './DistributorInvoiceForm.svelte';
	import DistributorInvoiceItem from './DistributorInvoiceItem.svelte';
	import DeleteDistributorInvoiceContent from './DeleteDistributorInvoiceContent.svelte';
	import ExcelDistributorInvoiceExport from './ExcelDistributorInvoiceExport.svelte';
	import { ChevronLeft, ChevronRight, View } from 'lucide-svelte';
	import ViewDistributorInvoice from './ViewDistributorInvoice.svelte';
	import DistributorInvoiceFilter from './DistributorInvoiceFilter.svelte';
	import { slide } from 'svelte/transition';
	import {
		isDistributorInvoicesLoading,
		selectedDistributorInvoice,
		setSelectedDistributorInvoice,
		modalStatus,
		paginationData,
		distributorInvoices,
		updateModalStatus,
		resetDistributorInvoiceModals
	} from '../viewmodels/DistributorInvoiceManagerViewModel';

	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { fetchDistributorInvoices } from '../viewmodels/DistributorInvoiceManagerViewModel';

	const selectedDistributorInvoiceIds = writable([]);
	const filters = writable({});

	function toggleSelectAll() {
		// If all items are already selected, deselect all
		if (
			$selectedDistributorInvoiceIds.length === $distributorInvoices.length &&
			$distributorInvoices.length > 0
		) {
			selectedDistributorInvoiceIds.set([]);
		} else {
			// Otherwise, select all items
			const allIds = $distributorInvoices.map((DistributorInvoice) => DistributorInvoice._id);
			selectedDistributorInvoiceIds.set(allIds);
		}
	}

	function toggleDistributorInvoiceSelection(id) {
		// Check if the ID is already in the selected list
		if ($selectedDistributorInvoiceIds.includes(id)) {
			// If yes, remove it (deselect)
			selectedDistributorInvoiceIds.update((ids) => ids.filter((existingId) => existingId !== id));
		} else {
			// If not, add it (select)
			selectedDistributorInvoiceIds.update((ids) => [...ids, id]);
		}
	}

	// Function to check if all DistributorInvoices are selected
	$: isAllSelected =
		$distributorInvoices.length > 0 &&
		$selectedDistributorInvoiceIds.length === $distributorInvoices.length;

	// Function to check if some DistributorInvoices are selected but not all
	$: isPartiallySelected =
		$selectedDistributorInvoiceIds.length > 0 &&
		$selectedDistributorInvoiceIds.length < $distributorInvoices.length;

	// Handle filter changes more efficiently
	function handleFilterChange(event) {
		const newFilters = { ...$filters, ...event.detail };
		console.log(newFilters);
		filters.set(newFilters);

		fetchDistributorInvoices(newFilters);

		//handledistri$distributorInvoices(newFilters);
		selectedDistributorInvoiceIds.set([]);
	}

	onMount(async () => {});
</script>

{#if !$modalStatus.create && !$modalStatus.view && !$modalStatus.update && !$modalStatus.delete}
	<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
		<!-- Attractive Header -->
		<div class="mb-8 text-center">
			<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
				Distributor Invoice Manager
			</h1>
			<p class="mx-auto max-w-3xl text-xl text-gray-600">Manage your distributor invoices</p>
		</div>

		<!-- Create Distributor Invoice Button -->
		{#if $userStore.role === 'ADMIN' || $userStore.role === 'NSM' || $userStore.role === 'DIST'}
			<div class="mb-6 flex justify-center">
				<button
					on:click={() => updateModalStatus('create', true)}
					class="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 text-lg font-semibold text-white shadow-lg transition-all hover:scale-105 hover:from-blue-600 hover:to-indigo-700 focus:outline-none"
				>
					+ Create New Distributor Invoice
				</button>
			</div>
		{/if}

		<!-- Filter Section with Modern Design -->
		<div class="mb-6" transition:slide>
			<DistributorInvoiceFilter on:filterChange={handleFilterChange} />
		</div>

		<!-- Loading Indicator -->
		{#if $isDistributorInvoicesLoading}
			<div
				class="flex flex-col items-center justify-center py-12"
				transition:fade={{ duration: 200 }}
			>
				<div class="mb-4 h-12 w-12 animate-spin rounded-full border-t-4 border-blue-500"></div>
				<p class="text-lg text-gray-600">Loading Distributor Invoice Data...</p>
			</div>
		{:else}
			<!-- Export Actions Row - Improved Layout -->
			<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
				<!-- Selection Counter and Select All -->
				<div class="flex items-center space-x-3">
					{#if $distributorInvoices.length > 0}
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

						{#if $selectedDistributorInvoiceIds.length > 0}
							<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
								{$selectedDistributorInvoiceIds.length} Distributor Invoice{$selectedDistributorInvoiceIds.length ===
								1
									? ''
									: 's'} selected
							</span>
						{/if}
					{/if}
				</div>

				<ExcelDistributorInvoiceExport
					distributorInvoiceList={$distributorInvoices}
					isDistributorInvoiceLoading={$isDistributorInvoicesLoading}
					selectedDistributorInvoiceIds={$selectedDistributorInvoiceIds}
					disabled={$isDistributorInvoicesLoading || $selectedDistributorInvoiceIds.length === 0}
				/>
			</div>
			<!-- DistributorInvoice List Section - Improved Layout -->
			<div class="space-y-4">
				{#if $distributorInvoices.length === 0}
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
							No Distributor Invoice records found
						</h3>
						<p class="mb-6 text-base text-gray-600">
							Try adjusting your filters or selecting a different date range.
						</p>
					</div>
				{:else}
					<div class="space-y-4">
						{#each $distributorInvoices as DistributorInvoice, index (DistributorInvoice._id)}
							<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
								<!-- Checkbox for DistributorInvoice selection - Better aligned -->
								<div class="self-start py-5 pr-2 pl-4">
									<input
										type="checkbox"
										checked={$selectedDistributorInvoiceIds.includes(DistributorInvoice._id)}
										on:change={() => toggleDistributorInvoiceSelection(DistributorInvoice._id)}
										class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
									/>
								</div>

								<!-- DistributorInvoice Item Component - Now takes full remaining width -->
								<div class="flex-grow py-1">
									<DistributorInvoiceItem
										on:update={(selectedDistributorInvoice) => {
											setSelectedDistributorInvoice(selectedDistributorInvoice.detail);
											resetDistributorInvoiceModals();
											updateModalStatus('update', true);
										}}
										on:delete={(selectedDistributorInvoice) => {
											console.log('Selected DistributorInvoice', selectedDistributorInvoice.detail);
											setSelectedDistributorInvoice(selectedDistributorInvoice.detail);
											resetDistributorInvoiceModals();
											updateModalStatus('delete', true);
										}}
										invoice={DistributorInvoice}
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

								// Fetch DistributorInvoices with updated filters
								fetchDistributorInvoices(newFilters);

								// Clear selections when changing pages
								selectedDistributorInvoiceIds.set([]);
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

								// Fetch DistributorInvoices with updated filters
								fetchDistributorInvoices(newFilters);

								// Clear selections when changing pages
								selectedDistributorInvoiceIds.set([]);
							}}
						/>
					</div>
				{/if}
			</div>
		{/if}
	</div>
{/if}

{#if $modalStatus.create}
	<DistributorInvoiceForm on:close={() => updateModalStatus('create', false)} editMode={false} />
{/if}

{#if $modalStatus.update}
	<DistributorInvoiceForm
		on:close={() => updateModalStatus('update', false)}
		editMode={true}
		invoice={$selectedDistributorInvoice}
	/>
{/if}

<Modal width="max-w-lg" isOpen={$modalStatus.view} on:close={() => resetDistributorInvoiceModals()}>
	<ViewDistributorInvoice invoice={$selectedDistributorInvoice} />
</Modal>
