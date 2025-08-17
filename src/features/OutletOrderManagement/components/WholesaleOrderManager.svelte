<script>
	import { fade, slide } from 'svelte/transition';
	import WholesaleOrderFilter from './WholesaleOrderFilter.svelte';
	import { writable } from 'svelte/store';
	import WholesaleOrderItem from './WholesaleOrderItem.svelte';
	import ExcelWholesaleOrderExport from './ExcelWholesaleOrderExport.svelte';
	import PDFWholesaleOrderExport from './PDFWholesaleOrderExport.svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { onMount } from 'svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import rejectWholesaleOrder from '../services/rejectWholesaleOrder';
	import {
		paginationData,
		WholesaleOrderList,
		WholesaleOrderStatusCount,
		isWholesaleOrderLoading,
		fetchFilteredWholesaleOrders
	} from '../viewmodels/WholesaleOrderManagerViewModel';

	// Enhanced filter form with more comprehensive initial state
	const filters = writable({});

	// Store for selected WholesaleOrder IDs
	const selectedWholesaleOrderIds = writable([]);

	// Lifecycle method to initialize data
	onMount(async () => {
		try {
			await fetchFilteredWholesaleOrders();
		} catch (error) {
			console.error('Failed to initialize WholesaleOrder management:', error);
		}
	});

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

		fetchFilteredWholesaleOrders(newFilters);
		selectedWholesaleOrderIds.set([]);
	}

	async function handleRejectWholesaleOrder(orderId) {
		try {
			const response = await rejectWholesaleOrder(orderId);
			addToast({ type: 'success', message: 'Order rejected successfully' });
			fetchFilteredWholesaleOrders($filters);
		} catch (error) {
			addToast({ type: 'error', message: error.message });
			console.error('Error rejecting order:', error);
		}
	}

	// Handler for WholesaleOrder selection
	function toggleWholesaleOrderSelection(WholesaleOrderId) {
		selectedWholesaleOrderIds.update((ids) => {
			if (ids.includes(WholesaleOrderId)) {
				return ids.filter((id) => id !== WholesaleOrderId);
			} else {
				return [...ids, WholesaleOrderId];
			}
		});
	}

	// Select/deselect all WholesaleOrders
	function toggleSelectAll() {
		if ($selectedWholesaleOrderIds.length === $WholesaleOrderList.length) {
			// Deselect all
			selectedWholesaleOrderIds.set([]);
		} else {
			// Select all
			selectedWholesaleOrderIds.set(
				$WholesaleOrderList.map((WholesaleOrder) => WholesaleOrder._id)
			);
		}
	}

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
			Wholesale Order Management
		</h1>
		<p class="mx-auto max-w-3xl text-xl text-gray-600">
			Efficiently manage and track your Wholesale Orders with our comprehensive dashboard
		</p>
	</div>

	<!-- Filter Section with Modern Design -->
	<div class="mb-6" transition:slide>
		<WholesaleOrderFilter
			statusCounts={$WholesaleOrderStatusCount}
			on:reset={() => {
				filters.set({});
				paginationData.update((data) => ({
					...data,
					currentPage: 1
				}));
				selectedWholesaleOrderIds.set([]);
				fetchFilteredWholesaleOrders();
			}}
			on:filterChange={(event) => {
				console.log(event.detail);
				handleFilterChange(event);
			}}
			class="rounded-lg bg-white p-4 shadow-md"
		/>
	</div>

	<!-- Loading Indicator -->
	{#if $isWholesaleOrderLoading}
		<div class="flex flex-col items-center justify-center py-12" transition:fade>
			<div
				class="bWholesaleOrder-t-4 bWholesaleOrder-blue-500 mb-4 h-12 w-12 animate-spin rounded-full"
			></div>
			<p class="text-lg text-gray-600">Loading WholesaleOrders...</p>
		</div>
	{:else}
		<!-- Export Actions Row - Improved Layout -->
		<div class="mb-4 rounded-lg bg-white p-4 shadow-sm">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<!-- Selection Counter and Select All -->
				<div class="flex items-center space-x-3">
					{#if $WholesaleOrderList.length > 0}
						<label class="flex items-center">
							<input
								type="checkbox"
								checked={$selectedWholesaleOrderIds.length === $WholesaleOrderList.length &&
									$WholesaleOrderList.length > 0}
								on:change={toggleSelectAll}
								class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
							/>
							<span class="ml-2 font-medium text-gray-700">Select All</span>
						</label>
						{#if $selectedWholesaleOrderIds.length > 0}
							<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
								{$selectedWholesaleOrderIds.length} Order{$selectedWholesaleOrderIds.length === 1
									? ''
									: 's'} selected
							</span>
						{/if}
					{/if}
				</div>

				<!-- Export Actions Group -->
				<div class="flex items-center space-x-3">
					<span class="text-sm font-medium text-gray-500">Export as:</span>
					<div class="flex space-x-2">
						<!-- Excel Export Component -->
						<ExcelWholesaleOrderExport
							selectedWholesaleOrderIds={$selectedWholesaleOrderIds}
							disabled={$isWholesaleOrderLoading ||
								$WholesaleOrderList.length === 0 ||
								$selectedWholesaleOrderIds.length === 0}
							on:exported={handleExportComplete}
							buttonClass="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-md border border-green-200 transition-colors"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5"
								viewBox="0 0 20 20"
								fill="currentColor"
							>
								<path
									fill-rule="evenodd"
									d="M3 3a1 1 0 011-1h12a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V3zm1.293 1.293a1 1 0 011.414 0L12 10.586l6.293-6.293a1 1 0 111.414 1.414l-7 7a1 1 0 01-1.414 0l-7-7a1 1 0 010-1.414z"
									clip-rule="evenodd"
								/>
							</svg>
							<span>Excel (.xlsx)</span>
						</ExcelWholesaleOrderExport>

						<!-- PDF Export Component -->
						<PDFWholesaleOrderExport
							selectedWholesaleOrderIds={$selectedWholesaleOrderIds}
							disabled={$isWholesaleOrderLoading ||
								$WholesaleOrderList.length === 0 ||
								$selectedWholesaleOrderIds.length === 0}
							on:exported={handleExportComplete}
							buttonClass="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-md border border-red-200 transition-colors"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5"
								viewBox="0 0 20 20"
								fill="currentColor"
							>
								<path
									fill-rule="evenodd"
									d="M3 3a1 1 0 011-1h12a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V3zm1.293 1.293a1 1 0 011.414 0L12 10.586l6.293-6.293a1 1 0 111.414 1.414l-7 7a1 1 0 01-1.414 0l-7-7a1 1 0 010-1.414z"
									clip-rule="evenodd"
								/>
							</svg>
							<span>PDF (.pdf)</span>
						</PDFWholesaleOrderExport>
					</div>
				</div>
			</div>

			<!-- No Orders Selected Message -->
			{#if $WholesaleOrderList.length > 0 && $selectedWholesaleOrderIds.length === 0}
				<div class="mt-2 text-center text-sm text-gray-500">
					Select orders to enable export options
				</div>
			{/if}
		</div>

		<!-- WholesaleOrders List Section - Improved Layout -->
		<div class="space-y-4">
			{#if $WholesaleOrderList.length === 0}
				<!-- Empty state remains the same -->
			{:else}
				<div class="space-y-4" transition:fade>
					{#each $WholesaleOrderList as WholesaleOrder (WholesaleOrder._id)}
						<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
							<!-- Checkbox for WholesaleOrder selection - Better aligned -->
							<div class="self-start py-5 pr-2 pl-4">
								<input
									type="checkbox"
									checked={$selectedWholesaleOrderIds.includes(WholesaleOrder._id)}
									on:change={() => toggleWholesaleOrderSelection(WholesaleOrder._id)}
									class="bWholesaleOrder-gray-300 h-5 w-5 rounded text-blue-600 focus:ring-blue-500"
								/>
							</div>

							<!-- WholesaleOrder Item Component - Now takes full remaining width -->
							<div class="flex-grow py-1">
								<WholesaleOrderItem
									on:invoice={(e) => console.log(e.detail)}
									on:invoiceAll={(e) => console.log(e.detail)}
									on:reject={(e) => {
										console.log(e.detail);
										handleRejectWholesaleOrder(e.detail.orderId);
									}}
									order={WholesaleOrder}
								/>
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
