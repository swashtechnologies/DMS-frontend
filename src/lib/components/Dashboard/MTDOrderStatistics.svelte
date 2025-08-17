<script>
	import { onMount } from 'svelte';
	import { fetchWithCache } from '$lib/cache';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import { createOrderStatisticsKey } from '$lib/cache';
	import { writable } from 'svelte/store';
	import {
		AlertCircle,
		ShoppingBag,
		Clock,
		FileText,
		ArrowUpDown,
		XCircle,
		Calendar,
		CalendarDays,
		Store,
		Building
	} from 'lucide-svelte';
	import { fly, fade, scale } from 'svelte/transition';
	export let user = { username: '', role: '', tenantId: '', _id: '' };

	let orderStatistics = writable({
		totalOrders: 0,
		pendingOrders: 0,
		invoicedOrders: 0,
		salesReturn: 0,
		cancelledOrders: 0
	});

	let isLoading = true;
	let hasError = false;
	let selectedPeriod = 'monthly';
	let selectedOrderType = 'non-wholesale'; // New state for order type toggle
	let periodOptions = [
		{ id: 'daily', label: 'Today', icon: Calendar },
		{ id: 'monthly', label: 'This Month', icon: CalendarDays }
	];

	let orderTypeOptions = [
		
		{ id: 'wholesale', label: 'Wholesale', icon: Building },
		{ id: 'non-wholesale', label: 'Non-Wholesale', icon: Store }
	];

	async function fetchStatistics(period, orderType) {
		const key = createOrderStatisticsKey(
			user.role === 'ADMIN' ? '' : user.tenantId,
			user._id,
			period,
			orderType // Include order type in cache key
		);
		const endpoint = selectedOrderType !== "wholesale" ? '/dashboard/mtd-order-statistics' : '/dashboard//stl-mtd-order-statistics';
		try {
			isLoading = true;
			hasError = false;
			const data = await fetchWithCache(key, endpoint, {
				period: period,
				
			});
			orderStatistics.set(data);
			isLoading = false;
		} catch (error) {
			console.log(error);
			addToast({ type: 'error', message: error.message });
			hasError = true;
			isLoading = false;
		}
	}

	function handlePeriodChange(period) {
		if (period !== selectedPeriod) {
			selectedPeriod = period;
			fetchStatistics(period, selectedOrderType);
		}
	}

	function handleOrderTypeChange(orderType) {
		if (orderType !== selectedOrderType) {
			selectedOrderType = orderType;
			fetchStatistics(selectedPeriod, orderType);
		}
	}

	onMount(() => {
		fetchStatistics(selectedPeriod, selectedOrderType);
	});

	// Helper function to format numbers
	function formatNumber(num) {
		return new Intl.NumberFormat('en-US', {
			maximumFractionDigits: 0
		}).format(num);
	}

	// Calculate percentages for visual indicators
	$: totalCount = $orderStatistics.totalOrders || 1; // Prevent division by zero
	$: pendingPercentage = ($orderStatistics.pendingOrders / totalCount) * 100;
	$: invoicedPercentage = ($orderStatistics.invoicedOrders / totalCount) * 100;
	$: salesReturnPercentage = ($orderStatistics.salesReturn / totalCount) * 100;
	$: cancelledPercentage = ($orderStatistics.cancelledOrders / totalCount) * 100;

	// Calculate breakdown colors based on percentages
	$: pendingColor = pendingPercentage > 30 ? 'amber-500' : 'amber-400';
	$: invoicedColor = invoicedPercentage > 50 ? 'emerald-500' : 'green-400';
	$: returnsColor = salesReturnPercentage > 20 ? 'red-500' : 'cyan-500';
	$: cancelledColor = cancelledPercentage > 15 ? 'red-600' : 'orange-500';

	// Helper function to get order type text for display
	$: orderTypeText =
		orderTypeOptions.find((o) => o.id === selectedOrderType)?.label || 'All Orders';
</script>

<div
	class="transform-style-3d perspective-1000 relative overflow-hidden rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-6 font-sans text-gray-800 shadow-xl backdrop-blur-lg"
>
	<!-- Top gradient border -->
	<div
		class="absolute top-0 right-0 left-0 h-2 rounded-t-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-500"
	></div>

	<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
		<div class="relative z-10 mb-4 sm:mb-0">
			<h2 class="m-0 text-2xl font-bold tracking-tight text-gray-800 sm:text-3xl">
				Order Statistics
			</h2>
			<span class="text-md mt-1 block font-medium text-gray-600">
				{selectedPeriod === 'daily' ? "Today's Overview" : 'Month to Date'}
				• {orderTypeText}
			</span>
		</div>

		<!-- Filter options container -->
		<div class="flex flex-col space-y-3 sm:flex-row sm:space-y-0 sm:space-x-3">
			<!-- Period selector -->
			<div
				class="relative z-10 flex gap-2 self-start rounded-xl border border-gray-100 bg-white p-1 shadow-md sm:self-center"
				in:fly={{ y: -20, duration: 400 }}
			>
				{#each periodOptions as option}
					<button
						class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 {selectedPeriod ===
						option.id
							? 'bg-indigo-100 text-indigo-700 shadow-sm'
							: 'text-gray-600 hover:bg-gray-100'}"
						on:click={() => handlePeriodChange(option.id)}
					>
						<svelte:component this={option.icon} class="h-4 w-4" />
						{option.label}
					</button>
				{/each}
			</div>

			<!-- Order type selector -->
			<div
				class="relative z-10 flex gap-2 self-start rounded-xl border border-gray-100 bg-white p-1 shadow-md sm:self-center"
				in:fly={{ y: -20, duration: 400, delay: 100 }}
			>
				{#each orderTypeOptions as option}
					<button
						class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 {selectedOrderType ===
						option.id
							? 'bg-indigo-100 text-indigo-700 shadow-sm'
							: 'text-gray-600 hover:bg-gray-100'}"
						on:click={() => handleOrderTypeChange(option.id)}
					>
						<svelte:component this={option.icon} class="h-4 w-4" />
						{option.label}
					</button>
				{/each}
			</div>
		</div>
	</div>

	{#if isLoading}
		<div class="my-8 flex flex-col items-center justify-center p-12" in:fade>
			<div
				class="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"
			></div>
			<p class="text-lg font-medium text-gray-700">Loading statistics...</p>
		</div>
	{:else if hasError}
		<div class="my-8 flex flex-col items-center justify-center p-12 text-center" in:fade>
			<AlertCircle class="mb-4 h-12 w-12 text-red-500" />
			<p class="text-lg font-medium text-gray-700">
				Failed to load statistics. Please try again later.
			</p>
			<button
				class="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-white transition-colors hover:bg-indigo-700"
				on:click={() => fetchStatistics(selectedPeriod, selectedOrderType)}
			>
				Retry
			</button>
		</div>
	{:else}
		<div class="mt-6 flex flex-col gap-8" in:fade={{ duration: 400 }}>
			<!-- Total Orders Card -->
			<div
				class="relative flex transform-gpu items-center overflow-hidden rounded-xl border border-indigo-200 bg-white p-6 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
				in:fly={{ y: 20, delay: 100, duration: 500 }}
			>
				<div
					class="absolute inset-0 bg-gradient-to-br from-indigo-50 to-transparent opacity-70"
				></div>
				<div
					class="relative z-10 mr-6 flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 shadow-md"
				>
					<svelte:component
						this={orderTypeOptions.find((o) => o.id === selectedOrderType)?.icon || ShoppingBag}
						class="h-8 w-8"
					/>
				</div>
				<div class="relative z-10 flex-1">
					<h3 class="text-md m-0 mb-1 font-semibold text-gray-600">
						{orderTypeText}
					</h3>
					<div class="flex items-baseline">
						<p class="m-0 text-3xl font-bold text-indigo-700">
							{formatNumber($orderStatistics.totalOrders)}
						</p>
						<span class="ml-2 text-sm font-medium text-gray-500">
							{selectedPeriod === 'daily' ? 'today' : 'this month'}
						</span>
					</div>
				</div>
			</div>

			<!-- Order Breakdown Header -->
			<div class="px-2" in:fly={{ y: 20, delay: 150, duration: 400 }}>
				<h3 class="mb-4 text-lg font-semibold text-gray-700">Order Breakdown</h3>
			</div>

			<!-- Card Grid -->
			<div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
				<!-- Pending Orders Card -->
				<div
					class="relative transform-gpu overflow-hidden rounded-xl border border-amber-100 bg-white p-5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
					in:fly={{ y: 20, delay: 200, duration: 500 }}
				>
					<div
						class="absolute inset-0 bg-gradient-to-br from-amber-50 to-transparent opacity-70"
					></div>
					<div class="mb-4 flex items-center">
						<div
							class="relative z-10 mr-4 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 shadow-md"
						>
							<Clock class="h-6 w-6" />
						</div>
						<div class="relative z-10 flex-1">
							<h3 class="text-md m-0 font-semibold text-gray-600">Pending</h3>
							<p class="m-0 text-2xl font-bold text-amber-600">
								{formatNumber($orderStatistics.pendingOrders)}
							</p>
						</div>
					</div>
					<div class="h-2.5 overflow-hidden rounded-full bg-gray-100">
						<div
							class="h-full rounded-full bg-{pendingColor} transition-all duration-500"
							style="width: {pendingPercentage}%"
						></div>
					</div>
					<p class="mt-2 text-right text-xs font-medium text-gray-500">
						{pendingPercentage.toFixed(1)}% of total
					</p>
				</div>

				<!-- Invoiced Orders Card -->
				<div
					class="relative transform-gpu overflow-hidden rounded-xl border border-emerald-100 bg-white p-5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
					in:fly={{ y: 20, delay: 300, duration: 500 }}
				>
					<div
						class="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-70"
					></div>
					<div class="mb-4 flex items-center">
						<div
							class="relative z-10 mr-4 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 shadow-md"
						>
							<FileText class="h-6 w-6" />
						</div>
						<div class="relative z-10 flex-1">
							<h3 class="text-md m-0 font-semibold text-gray-600">Invoiced</h3>
							<p class="m-0 text-2xl font-bold text-emerald-600">
								{formatNumber($orderStatistics.invoicedOrders)}
							</p>
						</div>
					</div>
					<div class="h-2.5 overflow-hidden rounded-full bg-gray-100">
						<div
							class="h-full rounded-full bg-{invoicedColor} transition-all duration-500"
							style="width: {invoicedPercentage}%"
						></div>
					</div>
					<p class="mt-2 text-right text-xs font-medium text-gray-500">
						{invoicedPercentage.toFixed(1)}% of total
					</p>
				</div>

				<!-- Returns Card -->
				<div
					class="relative transform-gpu overflow-hidden rounded-xl border border-cyan-100 bg-white p-5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
					in:fly={{ y: 20, delay: 400, duration: 500 }}
				>
					<div
						class="absolute inset-0 bg-gradient-to-br from-cyan-50 to-transparent opacity-70"
					></div>
					<div class="mb-4 flex items-center">
						<div
							class="relative z-10 mr-4 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-cyan-100 text-cyan-600 shadow-md"
						>
							<ArrowUpDown class="h-6 w-6" />
						</div>
						<div class="relative z-10 flex-1">
							<h3 class="text-md m-0 font-semibold text-gray-600">Returns</h3>
							<p class="m-0 text-2xl font-bold text-cyan-600">
								{formatNumber($orderStatistics.salesReturn)}
							</p>
						</div>
					</div>
					<div class="h-2.5 overflow-hidden rounded-full bg-gray-100">
						<div
							class="h-full rounded-full bg-{returnsColor} transition-all duration-500"
							style="width: {salesReturnPercentage}%"
						></div>
					</div>
					<p class="mt-2 text-right text-xs font-medium text-gray-500">
						{salesReturnPercentage.toFixed(1)}% of total
					</p>
				</div>

				<!-- Cancelled Orders Card -->
				<div
					class="relative transform-gpu overflow-hidden rounded-xl border border-orange-100 bg-white p-5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
					in:fly={{ y: 20, delay: 500, duration: 500 }}
				>
					<div
						class="absolute inset-0 bg-gradient-to-br from-orange-50 to-transparent opacity-70"
					></div>
					<div class="mb-4 flex items-center">
						<div
							class="relative z-10 mr-4 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600 shadow-md"
						>
							<XCircle class="h-6 w-6" />
						</div>
						<div class="relative z-10 flex-1">
							<h3 class="text-md m-0 font-semibold text-gray-600">Cancelled</h3>
							<p class="m-0 text-2xl font-bold text-orange-600">
								{formatNumber($orderStatistics.cancelledOrders)}
							</p>
						</div>
					</div>
					<div class="h-2.5 overflow-hidden rounded-full bg-gray-100">
						<div
							class="h-full rounded-full bg-{cancelledColor} transition-all duration-500"
							style="width: {cancelledPercentage}%"
						></div>
					</div>
					<p class="mt-2 text-right text-xs font-medium text-gray-500">
						{cancelledPercentage.toFixed(1)}% of total
					</p>
				</div>
			</div>
		</div>
	{/if}

	<!-- Decorative element -->
	<div
		class="absolute -right-20 -bottom-20 h-40 w-40 rounded-full bg-gradient-to-tl from-indigo-200 to-blue-100 opacity-20 blur-xl"
	></div>
	<div
		class="absolute -top-20 -left-20 h-40 w-40 rounded-full bg-gradient-to-br from-purple-200 to-indigo-100 opacity-20 blur-xl"
	></div>
</div>
