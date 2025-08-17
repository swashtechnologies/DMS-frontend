<script>
	import { onMount, onDestroy } from 'svelte';
	import { fade, fly } from 'svelte/transition';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { fetchWithCache } from '$lib/cache';
	import { writable } from 'svelte/store';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import { createCallageStatisticsKey } from '$lib/cache';
	import {
		ArrowUp,
		ArrowDown,
		RefreshCw,
		Loader2,
		AlertTriangle,
		Info,
		Users,
		PhoneCall,
		ClipboardCheck,
		TrendingUp,
		LineChart,
		Calendar,
		ShoppingCart,
		BarChart2
	} from 'lucide-svelte';

	// Improved store with loading and error states
	// Updated store structure to match backend response
	const callageStore = writable({
		data: {
			totalVisits: 0,
			productiveVisits: 0,
			unproductiveVisits: 0,
			totalOrderLines: 0,
			avgLinesPerCall: 0,
			scheduledVisits: 0
		},
		isLoading: true,
		error: null
	});

	$: if ($callageStore) {
		console.log($callageStore);
	}

	export let user = { username: '', role: '', tenantId: '', _id: '' };
	let refreshInterval;

	// Period selection
	let selectedPeriod = 'daily'; // Default to daily view
	const periods = [
		{ value: 'daily', label: 'Daily' },
		{ value: 'monthly', label: 'Monthly' }
	];

	// Wholesale filter - New addition
	let isWholesale = false; // Default to non-wholesale

	// Format numbers with commas for thousands
	const formatNumber = (input_number) => {
		return input_number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
	};

	// Format decimal numbers with specific precision
	const formatDecimal = (input_number, precision = 2) => {
		return parseFloat(input_number).toFixed(precision);
	};

	// Calculate percentage
	const calculatePercentage = (value, total) => {
		if (!total) return 0;
		return Math.min(Math.round((value / total) * 100), 100);
	};

	async function fetchStatistics() {
		callageStore.update((state) => ({ ...state, isLoading: true, error: null }));

		try {
			const key = createCallageStatisticsKey(
				user.role === 'ADMIN' ? '' : user.tenantId,
				user._id,
				selectedPeriod,
				isWholesale // Include wholesale filter in cache key
			);

			const endpoint = !isWholesale
				? '/dashboard/callage-statistics'
				: '/dashboard/wholesale-callage-statistics';
			const data = await fetchWithCache(key, endpoint, {
				period: selectedPeriod
			});

			callageStore.update((state) => ({
				data,
				isLoading: false,
				error: null
			}));
		} catch (error) {
			console.error('Failed to fetch callage statistics:', error);

			callageStore.update((state) => ({
				...state,
				isLoading: false,
				error: 'Could not fetch callage statistics'
			}));

			addToast({
				type: 'error',
				message: 'Could not fetch callage statistics'
			});
		}
	}

	// Handle period change
	function handlePeriodChange(period) {
		if (selectedPeriod !== period) {
			selectedPeriod = period;
			fetchStatistics();
		}
	}

	// Handle wholesale toggle - New function
	function handleWholesaleChange(wholesale) {
		if (isWholesale !== wholesale) {
			isWholesale = wholesale;
			fetchStatistics();
		}
	}

	onMount(() => {
		fetchStatistics();
		// Refresh data every 5 minutes
		refreshInterval = setInterval(fetchStatistics, 5 * 60 * 1000);
	});

	onDestroy(() => {
		if (refreshInterval) clearInterval(refreshInterval);
	});

	// Get the appropriate time period display text
	const getPeriodText = () => {
		return selectedPeriod === 'daily' ? "Today's Statistics" : "This Month's Statistics";
	};

	// Get the wholesale/non-wholesale display text - New function
	const getWholesaleText = () => {
		return isWholesale ? 'Wholesale' : 'Non-Wholesale';
	};
</script>

<div class="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-lg">
	<!-- Top gradient border - added animation -->
	<div
		class="animate-gradient-x absolute top-0 right-0 left-0 h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500"
	></div>

	<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h2 class="text-2xl font-bold text-gray-800">Callage Statistics</h2>
			<div class="flex items-center gap-2">
				<span class="text-sm text-gray-500">{getPeriodText()}</span>
				<!-- New wholesale indicator badge -->
				<span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
					{getWholesaleText()}
				</span>
			</div>
		</div>

		<div class="flex flex-col gap-3 sm:flex-row sm:items-center">
			<!-- Period selector -->
			<div class="inline-flex items-center rounded-lg border border-gray-200 bg-white shadow-sm">
				{#each periods as period}
					<button
						class="px-4 py-2 text-sm font-medium transition-colors duration-200 first:rounded-l-lg last:rounded-r-lg {selectedPeriod ===
						period.value
							? 'bg-blue-500 text-white'
							: 'bg-white text-gray-700 hover:bg-gray-50'}"
						on:click={() => handlePeriodChange(period.value)}
					>
						{period.label}
					</button>
				{/each}
			</div>

			<!-- Wholesale selector - New filter -->
			<div class="inline-flex items-center rounded-lg border border-gray-200 bg-white shadow-sm">
				<button
					class="px-4 py-2 text-sm font-medium transition-colors duration-200 first:rounded-l-lg {!isWholesale
						? 'bg-blue-500 text-white'
						: 'bg-white text-gray-700 hover:bg-gray-50'}"
					on:click={() => handleWholesaleChange(false)}
				>
					Non-Wholesale
				</button>
				<button
					class="px-4 py-2 text-sm font-medium transition-colors duration-200 last:rounded-r-lg {isWholesale
						? 'bg-blue-500 text-white'
						: 'bg-white text-gray-700 hover:bg-gray-50'}"
					on:click={() => handleWholesaleChange(true)}
				>
					Wholesale
				</button>
			</div>

			<!-- Refresh button - improved with tooltip -->
			<button
				class="group relative rounded-full p-2 transition-all duration-200 hover:bg-blue-50 hover:text-blue-500"
				on:click={fetchStatistics}
				disabled={$callageStore.isLoading}
				aria-label="Refresh statistics"
			>
				<RefreshCw
					class="h-5 w-5 {$callageStore.isLoading ? 'animate-spin text-blue-500' : 'text-gray-500'}"
				/>
				<div
					class="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 transform rounded bg-gray-800 px-2 py-1 text-xs whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100"
				>
					Refresh statistics
				</div>
			</button>
		</div>
	</div>

	{#if $callageStore.isLoading && !$callageStore.data.totalVisits}
		<div class="flex flex-col items-center justify-center py-10" in:fade>
			<div class="relative mb-4 h-16 w-16">
				<Loader2 class="h-full w-full animate-spin text-blue-500" />
			</div>
			<p class="font-medium text-gray-600">Loading statistics...</p>
		</div>
	{:else if $callageStore.error}
		<div class="flex flex-col items-center justify-center py-10 text-center" in:fade>
			<div class="mb-4 h-16 w-16 text-red-500">
				<AlertTriangle class="h-full w-full" />
			</div>
			<p class="mb-2 font-medium text-gray-700">Failed to load statistics</p>
			<p class="mb-4 text-sm text-gray-500">Please try refreshing the data</p>
			<button
				class="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-white transition-colors duration-200 hover:bg-blue-600"
				on:click={fetchStatistics}
			>
				<RefreshCw class="h-4 w-4" />
				Retry
			</button>
		</div>
	{:else}
		<div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" in:fade={{ duration: 300 }}>
			<!-- Total Visits Card - Enhanced with animations -->
			<div
				class="group relative overflow-hidden rounded-xl border border-blue-100 bg-gradient-to-b from-blue-50 to-white p-5 shadow-md transition-all duration-300 hover:translate-y-[-2px] hover:shadow-lg"
				in:fly={{ y: 20, delay: 100, duration: 400 }}
			>
				<div
					class="absolute top-0 right-0 -mt-8 -mr-8 h-24 w-24 rounded-full bg-blue-100 opacity-50 transition-all duration-300 group-hover:scale-110 group-hover:opacity-70"
				></div>

				<div class="relative z-10 mb-4 flex items-center">
					<div
						class="mr-4 rounded-lg bg-blue-100 p-3 text-blue-600 transition-all duration-300 group-hover:bg-blue-200"
					>
						<Users class="h-6 w-6" />
					</div>
					<div>
						<h3 class="text-sm font-medium text-gray-500">Total Visits</h3>
						<p class="text-2xl font-bold text-gray-800">
							{formatNumber($callageStore.data.totalVisits)}
						</p>
					</div>
				</div>

				<div class="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
					<div
						class="h-full rounded-full bg-blue-500 transition-all duration-500"
						style="width: 100%"
					></div>
				</div>
			</div>

			<!-- Productive Visits Card - Enhanced with animations -->
			<div
				class="group relative overflow-hidden rounded-xl border border-green-100 bg-gradient-to-b from-green-50 to-white p-5 shadow-md transition-all duration-300 hover:translate-y-[-2px] hover:shadow-lg"
				in:fly={{ y: 20, delay: 200, duration: 400 }}
			>
				<div
					class="absolute top-0 right-0 -mt-8 -mr-8 h-24 w-24 rounded-full bg-green-100 opacity-50 transition-all duration-300 group-hover:scale-110 group-hover:opacity-70"
				></div>

				<div class="relative z-10 mb-4 flex items-center">
					<div
						class="mr-4 rounded-lg bg-green-100 p-3 text-green-600 transition-all duration-300 group-hover:bg-green-200"
					>
						<TrendingUp class="h-6 w-6" />
					</div>
					<div>
						<h3 class="text-sm font-medium text-gray-500">Productive Visits</h3>
						<p class="text-2xl font-bold text-gray-800">
							{formatNumber($callageStore.data.productiveVisits)}
						</p>
					</div>
				</div>

				<div class="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
					<div
						class="h-full rounded-full bg-green-500 transition-all duration-500"
						style="width: {calculatePercentage(
							$callageStore.data.productiveVisits,
							$callageStore.data.totalVisits
						)}%"
					></div>
				</div>
				<p class="mt-2 text-right text-xs text-gray-500">
					{calculatePercentage(
						$callageStore.data.productiveVisits,
						$callageStore.data.totalVisits
					)}% of total
				</p>
			</div>

			<!-- Unproductive Visits Card - New addition -->
			<div
				class="group relative overflow-hidden rounded-xl border border-red-100 bg-gradient-to-b from-red-50 to-white p-5 shadow-md transition-all duration-300 hover:translate-y-[-2px] hover:shadow-lg"
				in:fly={{ y: 20, delay: 300, duration: 400 }}
			>
				<div
					class="absolute top-0 right-0 -mt-8 -mr-8 h-24 w-24 rounded-full bg-red-100 opacity-50 transition-all duration-300 group-hover:scale-110 group-hover:opacity-70"
				></div>

				<div class="relative z-10 mb-4 flex items-center">
					<div
						class="mr-4 rounded-lg bg-red-100 p-3 text-red-600 transition-all duration-300 group-hover:bg-red-200"
					>
						<ArrowDown class="h-6 w-6" />
					</div>
					<div>
						<h3 class="text-sm font-medium text-gray-500">Unproductive Visits</h3>
						<p class="text-2xl font-bold text-gray-800">
							{formatNumber($callageStore.data.unproductiveVisits)}
						</p>
					</div>
				</div>

				<div class="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
					<div
						class="h-full rounded-full bg-red-500 transition-all duration-500"
						style="width: {calculatePercentage(
							$callageStore.data.unproductiveVisits,
							$callageStore.data.totalVisits
						)}%"
					></div>
				</div>
				<p class="mt-2 text-right text-xs text-gray-500">
					{calculatePercentage(
						$callageStore.data.unproductiveVisits,
						$callageStore.data.totalVisits
					)}% of total
				</p>
			</div>

			<!-- Scheduled Visits Card - New addition -->
			<div
				class="group relative overflow-hidden rounded-xl border border-purple-100 bg-gradient-to-b from-purple-50 to-white p-5 shadow-md transition-all duration-300 hover:translate-y-[-2px] hover:shadow-lg"
				in:fly={{ y: 20, delay: 400, duration: 400 }}
			>
				<div
					class="absolute top-0 right-0 -mt-8 -mr-8 h-24 w-24 rounded-full bg-purple-100 opacity-50 transition-all duration-300 group-hover:scale-110 group-hover:opacity-70"
				></div>

				<div class="relative z-10 mb-4 flex items-center">
					<div
						class="mr-4 rounded-lg bg-purple-100 p-3 text-purple-600 transition-all duration-300 group-hover:bg-purple-200"
					>
						<Calendar class="h-6 w-6" />
					</div>
					<div>
						<h3 class="text-sm font-medium text-gray-500">Scheduled Visits</h3>
						<p class="text-2xl font-bold text-gray-800">
							{formatNumber($callageStore.data.scheduledVisits)}
						</p>
					</div>
				</div>

				<div class="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
					<div
						class="h-full rounded-full bg-purple-500 transition-all duration-500"
						style="width: 100%"
					></div>
				</div>
			</div>
		</div>

		<!-- Second row of cards for order-related metrics -->
		<div class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2" in:fade={{ duration: 300, delay: 100 }}>
			<!-- Total Order Lines Card -->
			<div
				class="group relative overflow-hidden rounded-xl border border-amber-100 bg-gradient-to-b from-amber-50 to-white p-5 shadow-md transition-all duration-300 hover:translate-y-[-2px] hover:shadow-lg"
				in:fly={{ y: 20, delay: 500, duration: 400 }}
			>
				<div
					class="absolute top-0 right-0 -mt-8 -mr-8 h-24 w-24 rounded-full bg-amber-100 opacity-50 transition-all duration-300 group-hover:scale-110 group-hover:opacity-70"
				></div>

				<div class="relative z-10 mb-4 flex items-center">
					<div
						class="mr-4 rounded-lg bg-amber-100 p-3 text-amber-600 transition-all duration-300 group-hover:bg-amber-200"
					>
						<ShoppingCart class="h-6 w-6" />
					</div>
					<div>
						<h3 class="text-sm font-medium text-gray-500">Total Order Lines</h3>
						<p class="text-2xl font-bold text-gray-800">
							{formatNumber($callageStore.data.totalOrderLines)}
						</p>
					</div>
				</div>

				<div class="mt-2">
					<div class="flex items-center justify-between">
						<span class="text-xs text-gray-500">Total Orders</span>
						<span class="text-sm font-medium text-gray-700"
							>{formatNumber($callageStore.data.totalOrderLines)}</span
						>
					</div>
				</div>
			</div>

			<!-- Average Lines Per Call Card -->
			<div
				class="group relative overflow-hidden rounded-xl border border-indigo-100 bg-gradient-to-b from-indigo-50 to-white p-5 shadow-md transition-all duration-300 hover:translate-y-[-2px] hover:shadow-lg"
				in:fly={{ y: 20, delay: 600, duration: 400 }}
			>
				<div
					class="absolute top-0 right-0 -mt-8 -mr-8 h-24 w-24 rounded-full bg-indigo-100 opacity-50 transition-all duration-300 group-hover:scale-110 group-hover:opacity-70"
				></div>

				<div class="relative z-10 mb-4 flex items-center">
					<div
						class="mr-4 rounded-lg bg-indigo-100 p-3 text-indigo-600 transition-all duration-300 group-hover:bg-indigo-200"
					>
						<BarChart2 class="h-6 w-6" />
					</div>
					<div>
						<h3 class="text-sm font-medium text-gray-500">Avg. Lines Per Call</h3>
						<p class="text-2xl font-bold text-gray-800">
							{formatDecimal($callageStore.data.avgLinesPerCall, 1)}
						</p>
					</div>
				</div>

				<div class="mt-2">
					<div class="flex items-center justify-between">
						<span class="text-xs text-gray-500">Efficiency Rating</span>
						<div class="flex items-center">
							{#if $callageStore.data.avgLinesPerCall > 1}
								<ArrowUp class="mr-1 h-3 w-3 text-green-500" />
								<span class="text-sm font-medium text-green-600">Good</span>
							{:else}
								<ArrowDown class="mr-1 h-3 w-3 text-amber-500" />
								<span class="text-sm font-medium text-amber-600">Needs Improvement</span>
							{/if}
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Summary Section - Enhanced with animations and period-specific text and wholesale information -->
		{#if !$callageStore.isLoading}
			<div
				class="mt-6 rounded-xl border border-gray-200 bg-gradient-to-r from-gray-50 to-white p-4 shadow-sm transition-all duration-300 hover:shadow"
				in:fade={{ delay: 700, duration: 300 }}
			>
				<div class="mb-2 flex flex-wrap items-center gap-2 text-gray-700">
					<div class="rounded-full bg-blue-100 p-1.5">
						<LineChart class="h-5 w-5 text-blue-500" />
					</div>
					<h3 class="font-medium">Activity Summary</h3>
					<!-- Period indicator -->
					<span class="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
						{selectedPeriod === 'daily' ? 'Today' : 'This Month'}
					</span>
					<!-- Wholesale indicator - New addition -->
					<span class="rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">
						{isWholesale ? 'Wholesale' : 'Non-Wholesale'}
					</span>
				</div>
				<p class="text-sm text-gray-600">
					{selectedPeriod === 'daily' ? 'Today' : 'This month'} you have completed
					<span class="font-medium text-blue-600"
						>{formatNumber($callageStore.data.totalVisits)}</span
					>
					{isWholesale ? 'wholesale' : 'non-wholesale'} visits, with
					<span class="font-medium text-green-600"
						>{formatNumber($callageStore.data.productiveVisits)}</span
					>
					productive visits and
					<span class="font-medium text-red-600"
						>{formatNumber($callageStore.data.unproductiveVisits)}</span
					>
					unproductive visits. You have
					<span class="font-medium text-purple-600"
						>{formatNumber($callageStore.data.scheduledVisits)}</span
					>
					scheduled visits for the {selectedPeriod === 'daily' ? 'day' : 'month'}. Your order
					efficiency is
					<span class="font-medium text-amber-600"
						>{formatDecimal($callageStore.data.avgLinesPerCall, 1)}</span
					>
					lines per call with a total of
					<span class="font-medium text-indigo-600"
						>{formatNumber($callageStore.data.totalOrderLines)}</span
					>
					order lines.
				</p>
			</div>
		{/if}
	{/if}

	{#if $callageStore.isLoading && $callageStore.data.totalVisits}
		<div
			class="absolute inset-0 z-20 flex items-center justify-center bg-white/70 backdrop-blur-sm"
			in:fade={{ duration: 200 }}
		>
			<div class="flex items-center gap-3 rounded-full bg-white px-4 py-2 shadow-md">
				<Loader2 class="h-5 w-5 animate-spin text-blue-500" />
				<span class="font-medium text-gray-700">Refreshing...</span>
			</div>
		</div>
	{/if}
</div>

<style>
	/* Add this for the gradient animation */
	@keyframes gradient-x {
		0% {
			background-position: 0% 50%;
		}
		50% {
			background-position: 100% 50%;
		}
		100% {
			background-position: 0% 50%;
		}
	}

	.animate-gradient-x {
		background-size: 200% 200%;
		animation: gradient-x 3s ease infinite;
	}
</style>
