<script>
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { slide } from 'svelte/transition';
	import { writable } from 'svelte/store';
	import {
		Building,
		Filter,
		Search,
		X,
		XCircle,
		Plus,
		ShoppingBag,
		Calendar,
		Loader2
	} from 'lucide-svelte';

	import {
		returns,
		isReturnsLoading,
		selectedReturn,
		modalStatus,
		returnFilters,
		returnFiltersForm,
		paginationData,
		tenants,
		suppliers
	} from '../viewmodels/DistributorReturnManagerViewModel';

	import {
		fetchSuppliersForDistributorReturn,
		fetchTenantsForDistributorReturn,
		listFilteredReturns,
		setSelectedReturn,
		clearFilters,
		applyFilters,
		resetDistributorReturnModals,
		updateModalStatus
	} from '../viewmodels/DistributorReturnManagerViewModel';

	import { userStore } from '$lib/viewmodels/ProfileViewModel';

	import DistributorReturnForm from './DistributorReturnForm.svelte';
	import DistributorReturnItem from './DistributorReturnItem.svelte';
	import DistributorReturnFilter from './DistributorReturnFilter.svelte';
	import ExcelDistributorReturnExport from './ExcelDistributorReturnExport.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import Pagination from '$lib/components/Pagination.svelte';

	const selectedDistributorReturnIds = writable([]);
	const filters = writable({});

	function toggleSelectAll() {
		// If all items are already selected, deselect all
		if ($selectedDistributorReturnIds.length === $returns.length && $returns.length > 0) {
			selectedDistributorReturnIds.set([]);
		} else {
			// Otherwise, select all items
			const allIds = $returns.map((DistributorReturn) => DistributorReturn._id);
			selectedDistributorReturnIds.set(allIds);
		}
	}

	function toggleDistributorReturnSelection(id) {
		// Check if the ID is already in the selected list
		if ($selectedDistributorReturnIds.includes(id)) {
			// If yes, remove it (deselect)
			selectedDistributorReturnIds.update((ids) => ids.filter((existingId) => existingId !== id));
		} else {
			// If not, add it (select)
			selectedDistributorReturnIds.update((ids) => [...ids, id]);
		}
	}

	// Function to check if all returns are selected
	$: isAllSelected =
		$returns.length > 0 && $selectedDistributorReturnIds.length === $returns.length;

	// Function to check if some returns are selected but not all
	$: isPartiallySelected =
		$selectedDistributorReturnIds.length > 0 &&
		$selectedDistributorReturnIds.length < $returns.length;

	// Handle filter changes more efficiently
	function handleFilterChange(event) {
		const newFilters = { ...$filters, ...event.detail };
		console.log(newFilters);
		filters.set(newFilters);

		listFilteredReturns(newFilters);

		//handledistri$returns(newFilters);
		selectedDistributorReturnIds.set([]);
	}

	onMount(async () => {
		await fetchSuppliersForDistributorReturn();
		if ($userStore.role == 'ADMIN') {
			await fetchTenantsForDistributorReturn();
		}

		await listFilteredReturns();
	});
</script>

{#if !$modalStatus.create && !$modalStatus.update && !$modalStatus.view && !$modalStatus.delete}
	<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
		<!-- Attractive Header -->
		<div class="mb-8 text-center">
			<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
				Distributor Purchase Returns
			</h1>
			<p class="mx-auto max-w-3xl text-xl text-gray-600">
				Manage your distributor purchase returns
			</p>
		</div>
		<!-- Create Distributor Purchase Return Button -->
		{#if $userStore.role === 'ADMIN' || $userStore.role === 'NSM' || $userStore.role === 'DIST'}
			<div class="mb-6 flex justify-center">
				<button
					on:click={() => updateModalStatus('create', true)}
					class="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 text-lg font-semibold text-white shadow-lg transition-all hover:scale-105 hover:from-blue-600 hover:to-indigo-700 focus:outline-none"
				>
					+ Create New Distributor Purchase Return
				</button>
			</div>
		{/if}

		<!-- Filter Section with Modern Design -->
		<div class="mb-6" transition:slide>
			<DistributorReturnFilter on:filterChange={handleFilterChange} />
		</div>

		<!-- Loading Indicator -->
		{#if $isReturnsLoading}
			<div
				class="flex flex-col items-center justify-center py-12"
				transition:fade={{ duration: 200 }}
			>
				<div class="mb-4 h-12 w-12 animate-spin rounded-full border-t-4 border-blue-500"></div>
				<p class="text-lg text-gray-600">Loading Distributor Return Data...</p>
			</div>
		{:else}
			<!-- Export Actions Row - Improved Layout -->
			<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
				<!-- Selection Counter and Select All -->
				<div class="flex items-center space-x-3">
					{#if $returns.length > 0}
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

						{#if $selectedDistributorReturnIds.length > 0}
							<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
								{$selectedDistributorReturnIds.length} Distributor Return{$selectedDistributorReturnIds.length ===
								1
									? ''
									: 's'} selected
							</span>
						{/if}
					{/if}
				</div>

				<ExcelDistributorReturnExport
					distributorReturnList={$returns}
					isDistributorReturnLoading={$isReturnsLoading}
					selectedDistributorReturnIds={$selectedDistributorReturnIds}
					disabled={$isReturnsLoading || $selectedDistributorReturnIds.length === 0}
				/>
			</div>
			<!-- DistributorReturn List Section - Improved Layout -->
			<div class="space-y-4">
				{#if $returns.length === 0}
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
							No Distributor Return records found
						</h3>
						<p class="mb-6 text-base text-gray-600">
							Try adjusting your filters or selecting a different date range.
						</p>
					</div>
				{:else}
					<div class="space-y-4">
						{#each $returns as DistributorReturn, index (DistributorReturn._id)}
							<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
								<!-- Checkbox for DistributorReturn selection - Better aligned -->
								<div class="self-start py-5 pr-2 pl-4">
									<input
										type="checkbox"
										checked={$selectedDistributorReturnIds.includes(DistributorReturn._id)}
										on:change={() => toggleDistributorReturnSelection(DistributorReturn._id)}
										class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
									/>
								</div>

								<!-- DistributorReturn Item Component - Now takes full remaining width -->
								<div class="flex-grow py-1">
									<DistributorReturnItem
										on:update={(selectedDistributorReturn) => {
											setSelectedDistributorReturn(selectedDistributorReturn.detail);
											resetDistributorReturnModals();
											updateModalStatus('update', true);
										}}
										on:delete={(selectedDistributorReturn) => {
											console.log('Selected DistributorReturn', selectedDistributorReturn.detail);
											setSelectedDistributorReturn(selectedDistributorReturn.detail);
											resetDistributorReturnModals();
											updateModalStatus('delete', true);
										}}
										returnData={DistributorReturn}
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

								// Fetch returns with updated filters
								listFilteredReturns(newFilters);

								// Clear selections when changing pages
								selectedDistributorReturnIds.set([]);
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

								// Fetch returns with updated filters
								listFilteredReturns(newFilters);

								// Clear selections when changing pages
								selectedDistributorReturnIds.set([]);
							}}
						/>
					</div>
				{/if}
			</div>
		{/if}
	</div>
{/if}

{#if $modalStatus.create}
	<DistributorReturnForm />
{/if}

<Modal isOpen={$modalStatus.view} on:close={() => resetDistributorReturnModals()}>
	<ViewDistributorReturn purchaseReturn={$selectedReturn} />
</Modal>
