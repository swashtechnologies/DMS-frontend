<script>
	import PaymentCollectionFilter from './PaymentCollectionFilter.svelte';
	import { writable, get } from 'svelte/store';
	import {
		paymentCollectionList,
		isPaymentCollectionsLoading,
		selectedPaymentCollection,
		modalStatus,
		paginationData
	} from '../viewmodels/PaymentCollectionViewModel';
	import {
		updateModalStatus,
		setSelectedPaymentCollection,
		handlePaymentCollectionCreate,
		handlePaymentCollectionList,
		handlePaymentCollectionDelete,
		handlePaymentCollectionUpdate
	} from '../viewmodels/PaymentCollectionViewModel';
	import Modal from '$lib/components/Modal.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import CreatePaymentCollection from './CreatePaymentCollection.svelte';
	import UpdatePaymentCollection from './UpdatePaymentCollection.svelte';
	import DeletePaymentCollectionContent from './DeletePaymentCollectionContent.svelte';
	import ExcelPaymentCollectionExport from './ExcelPaymentCollectionExport.svelte';

	import { userStore } from '$lib/viewmodels/ProfileViewModel';

	import { slide, fade } from 'svelte/transition';
	import PaymentCollectionItem from './PaymentCollectionItem.svelte';
	import { onMount } from 'svelte';

	const filters = writable({});
	const selectedPaymentCollectionIds = writable([]);

	function toggleSelectAll() {
		// If all items are already selected, deselect all
		if (
			$selectedPaymentCollectionIds.length === $paymentCollectionList.length &&
			$paymentCollectionList.length > 0
		) {
			selectedPaymentCollectionIds.set([]);
		} else {
			// Otherwise, select all items
			const allIds = $paymentCollectionList.map((PaymentCollection) => PaymentCollection._id);
			selectedPaymentCollectionIds.set(allIds);
		}
	}

	function togglePaymentCollectionSelection(id) {
		// Check if the ID is already in the selected list
		if ($selectedPaymentCollectionIds.includes(id)) {
			// If yes, remove it (deselect)
			selectedPaymentCollectionIds.update((ids) => ids.filter((existingId) => existingId !== id));
		} else {
			// If not, add it (select)
			selectedPaymentCollectionIds.update((ids) => [...ids, id]);
		}
	}

	// Function to check if all PaymentCollections are selected
	$: isAllSelected =
		$paymentCollectionList.length > 0 &&
		$selectedPaymentCollectionIds.length === $paymentCollectionList.length;

	// Function to check if some PaymentCollections are selected but not all
	$: isPartiallySelected =
		$selectedPaymentCollectionIds.length > 0 &&
		$selectedPaymentCollectionIds.length < $paymentCollectionList.length;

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

		handlePaymentCollectionList(newFilters);
		selectedPaymentCollectionIds.set([]);
	}

	onMount(async () => {
		handlePaymentCollectionList()
	})
</script>

{#if !$modalStatus.create && !$modalStatus.update && !$modalStatus.delete}
	<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
		<!-- Attractive Header -->
		<div class="mb-8 text-center">
			<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
				Payment Collection Manager
			</h1>
			<p class="mx-auto max-w-3xl text-xl text-gray-600">Manage and track your payments</p>
		</div>

		<!-- Create Payment Collection Button -->
		{#if $userStore.role !== 'ADMIN' && $userStore.role !== 'DSE' && $userStore.role !== 'DIST'}
			<div class="mb-6 flex justify-center">
				<button
					on:click={() => updateModalStatus('create', true)}
					class="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 text-lg font-semibold text-white shadow-lg transition-all hover:scale-105 hover:from-blue-600 hover:to-indigo-700 focus:outline-none"
				>
					+ Create New Payment Collection
				</button>
			</div>
		{/if}

		<!-- Filter Section with Modern Design -->
		<div class="mb-6" transition:slide>
			<PaymentCollectionFilter on:filterChange={handleFilterChange} />
		</div>

		<!-- Loading Indicator -->
		{#if $isPaymentCollectionsLoading}
			<div
				class="flex flex-col items-center justify-center py-12"
				transition:fade={{ duration: 200 }}
			>
				<div class="mb-4 h-12 w-12 animate-spin rounded-full border-t-4 border-blue-500"></div>
				<p class="text-lg text-gray-600">Loading Payment Collections Data...</p>
			</div>
		{:else}
			<!-- Export Actions Row - Improved Layout -->
			<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
				<!-- Selection Counter and Select All -->
				<div class="flex items-center space-x-3">
					{#if $paymentCollectionList.length > 0}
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

						{#if $selectedPaymentCollectionIds.length > 0}
							<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
								{$selectedPaymentCollectionIds.length} Paymment Collection {$selectedPaymentCollectionIds.length ===
								1
									? ''
									: 's'} selected
							</span>
						{/if}
					{/if}
				</div>

				<ExcelPaymentCollectionExport
					paymentCollectionList={$paymentCollectionList}
					isPaymentCollectionLoading={$isPaymentCollectionsLoading}
					selectedPaymentCollectionIds={$selectedPaymentCollectionIds}
					disabled={$isPaymentCollectionsLoading || $selectedPaymentCollectionIds.length === 0}
				/>
			</div>
			<!-- payment List Section - Improved Layout -->
			<div class="space-y-4">
				{#if $paymentCollectionList.length === 0}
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
						<h3 class="mb-2 text-xl font-medium text-gray-900">No payment records found</h3>
						<p class="mb-6 text-base text-gray-600">
							Try adjusting your filters or selecting a different date range.
						</p>
					</div>
				{:else}
					<div class="space-y-4">
						{#each $paymentCollectionList as payment, index (payment._id)}
							<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
								<!-- Checkbox for payment selection - Better aligned -->
								<div class="self-start py-5 pr-2 pl-4">
									<input
										type="checkbox"
										checked={$selectedPaymentCollectionIds.includes(payment._id)}
										on:change={() => togglePaymentCollectionSelection(payment._id)}
										class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
									/>
								</div>

								<!-- payment Item Component - Now takes full remaining width -->
								<div class="flex-grow py-1">
									<PaymentCollectionItem
										on:update={(selectedpayment) => {
											setSelectedPaymentCollection(selectedpayment.detail);
											updateModalStatus('update', true);
										}}
										on:delete={(selectedpayment) => {
											console.log('Selected payment', selectedpayment.detail);
											setSelectedPaymentCollection(selectedpayment.detail);
											updateModalStatus('delete', true);
										}}
										paymentCollection={payment}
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

								// Fetch payments with updated filters
								handlePaymentCollectionList(newFilters);

								// Clear selections when changing pages
								selectedPaymentCollectionIds.set([]);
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

								// Fetch payments with updated filters
								handlePaymentCollectionList(newFilters);

								// Clear selections when changing pages
								selectedPaymentCollectionIds.set([]);
							}}
						/>
					</div>
				{/if}
			</div>
		{/if}
	</div>
{/if}

{#if $modalStatus.create}
	<CreatePaymentCollection
		on:create={(event) => {
			handlePaymentCollectionCreate(event.detail);
		}}
		on:cancel={() => updateModalStatus('create', false)}
	/>
{/if}

{#if $modalStatus.update}
	<UpdatePaymentCollection
		on:update={(event) => handlePaymentCollectionUpdate(event.detail)}
		existingData={$selectedPaymentCollection}
		on:cancel={() => updateModalStatus('update', false)}
	/>
{/if}

<Modal
	isOpen={$modalStatus.delete}
	on:close={() => {
		updateModalStatus('delete', false);
	}}
>
	<DeletePaymentCollectionContent
		on:confirm={(event) => event.detail}
		paymentCollection={$selectedPaymentCollection}
	/>
</Modal>
