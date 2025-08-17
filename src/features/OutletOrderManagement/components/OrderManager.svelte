<script>
	import { fade, slide } from 'svelte/transition';
	import OrderFilter from './OrderFilter.svelte';
	import { writable } from 'svelte/store';
	import OrderItem from './OrderItem.svelte';
	import ExcelOrderExport from './ExcelOrderExport.svelte';
	import PDFOrderExport from './PDFOrderExport.svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { onMount } from 'svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import rejectOrder from '../services/rejectOrder';
	import {
		paginationData,
		orderList,
		orderStatusCount,
		isOrderLoading,
		fetchFilteredOrders
	} from '../viewmodels/OrderManagerViewModel';

	// Enhanced filter form with more comprehensive initial state
	const filters = writable({});

	// Store for selected order IDs
	const selectedOrderIds = writable([]);

	// Lifecycle method to initialize data
	onMount(async () => {
		try {
			await fetchFilteredOrders();
		} catch (error) {
			console.error('Failed to initialize order management:', error);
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

		fetchFilteredOrders(newFilters);
		selectedOrderIds.set([]);
	}

	async function handleRejectOrder(orderId) {
		try {
			const response = await rejectOrder(orderId);
			addToast({ type: 'success', message: 'Order rejected successfully' });
			fetchFilteredOrders($filters);
		} catch (error) {
			addToast({ type: 'error', message: error.message });
			console.error('Error rejecting order:', error);
		}
	}

	// Handler for order selection
	function toggleOrderSelection(orderId) {
		selectedOrderIds.update((ids) => {
			if (ids.includes(orderId)) {
				return ids.filter((id) => id !== orderId);
			} else {
				return [...ids, orderId];
			}
		});
	}

	// Select/deselect all orders
	function toggleSelectAll() {
		if ($selectedOrderIds.length === $orderList.length) {
			// Deselect all
			selectedOrderIds.set([]);
		} else {
			// Select all
			selectedOrderIds.set($orderList.map((order) => order._id));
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
			Order Management
		</h1>
		<p class="mx-auto max-w-3xl text-xl text-gray-600">
			Efficiently manage and track your orders with our comprehensive dashboard
		</p>
	</div>

	<!-- Filter Section with Modern Design -->
	<div class="mb-6" transition:slide>
		<OrderFilter
			statusCounts={$orderStatusCount}
			on:reset={() => {
				filters.set({});
				paginationData.update((data) => ({
					...data,
					currentPage: 1
				}));
				selectedOrderIds.set([]);
				fetchFilteredOrders();
			}}
			on:filterChange={(event) => {
				console.log(event.detail);
				handleFilterChange(event);
			}}
			class="rounded-lg bg-white p-4 shadow-md"
		/>
	</div>

	<!-- Loading Indicator -->
	{#if $isOrderLoading}
		<div class="flex flex-col items-center justify-center py-12" transition:fade>
			<div class="mb-4 h-12 w-12 animate-spin rounded-full border-t-4 border-blue-500"></div>
			<p class="text-lg text-gray-600">Loading Orders...</p>
		</div>
	{:else}
		<!-- Export Actions Row - Improved Layout -->
		<div class="mb-4 rounded-lg bg-white p-4 shadow-sm">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<!-- Selection Counter and Select All -->
				<div class="flex items-center space-x-3">
					{#if $orderList.length > 0}
						<label class="flex items-center">
							<input
								type="checkbox"
								checked={$selectedOrderIds.length === $orderList.length && $orderList.length > 0}
								on:change={toggleSelectAll}
								class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
							/>
							<span class="ml-2 font-medium text-gray-700">Select All</span>
						</label>
						{#if $selectedOrderIds.length > 0}
							<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
								{$selectedOrderIds.length} order{$selectedOrderIds.length === 1 ? '' : 's'} selected
							</span>
						{/if}
					{/if}
				</div>

				<!-- Export Actions Group -->
				<div class="flex items-center space-x-3">
					<span class="text-sm font-medium text-gray-500">Export as:</span>
					<div class="flex space-x-2">
						<!-- Excel Export Component -->
						<ExcelOrderExport
							selectedOrderIds={$selectedOrderIds}
							disabled={$isOrderLoading ||
								$orderList.length === 0 ||
								$selectedOrderIds.length === 0}
							on:exported={handleExportComplete}
							buttonClass="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-md border border-green-200 transition-colors"
						/>

						<!-- PDF Export Component -->
						<PDFOrderExport
							selectedOrderIds={$selectedOrderIds}
							disabled={$isOrderLoading ||
								$orderList.length === 0 ||
								$selectedOrderIds.length === 0}
							on:exported={handleExportComplete}
							buttonClass="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-md border border-red-200 transition-colors"
						/>
					</div>
				</div>
			</div>

			<!-- No Orders Selected Message -->
			{#if $orderList.length > 0 && $selectedOrderIds.length === 0}
				<div class="mt-2 text-center text-sm text-gray-500">
					Select orders to enable export options
				</div>
			{/if}
		</div>
		<!-- Orders List Section - Improved Layout -->
		<div class="space-y-4">
			{#if $orderList.length === 0}
				<!-- Empty state remains the same -->
			{:else}
				<div class="space-y-4" transition:fade>
					{#each $orderList as order (order._id)}
						<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
							<!-- Checkbox for order selection - Better aligned -->
							<div class="self-start py-5 pr-2 pl-4">
								<input
									type="checkbox"
									checked={$selectedOrderIds.includes(order._id)}
									on:change={() => toggleOrderSelection(order._id)}
									class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
								/>
							</div>

							<!-- Order Item Component - Now takes full remaining width -->
							<div class="flex-grow py-1">
								<OrderItem
									on:invoice={(e) => console.log(e.detail)}
									on:invoiceAll={(e) => console.log(e.detail)}
									on:reject={(e) => {
										console.log(e.detail);
										handleRejectOrder(e.detail.orderId);
									}}
									{order}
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
