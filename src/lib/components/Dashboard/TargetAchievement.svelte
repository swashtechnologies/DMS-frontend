<script>
	import { fetchWithCache } from '$lib/cache';
	import { fly, fade, scale } from 'svelte/transition';
	import { writable } from 'svelte/store';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import { createSalesTargetAchievementKey } from '$lib/cache';
	import { onMount } from 'svelte';
	import { tweened } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';

	// Import Lucide icons
	import {
		RefreshCw,
		Calendar,
		CalendarDays,
		CalendarClock,
		CalendarRange,
		Clipboard,
		TrendingUp,
		TrendingDown,
		Target,
		CheckCircle,
		AlertCircle,
		BarChart4,
		Award,
		DollarSign
	} from 'lucide-svelte';

	export let user = { username: '', role: '', _id: '', tenantId: '' };

	// Stores for component state
	const currentAchievement = writable(null);
	const isLoading = writable(false);
	const hasError = writable(false);

	// Tweened progress value for smooth animation
	const progressValue = tweened(0, {
		duration: 1500,
		easing: cubicOut
	});

	// Sales type and period selection
	let salesType = 'non-wholesale';
	const selectedPeriod = writable('monthly');

	// Available periods
	const periods = [
		{ id: 'daily', label: 'Daily', icon: Calendar },
		{ id: 'weekly', label: 'Weekly', icon: CalendarDays },
		{ id: 'monthly', label: 'Monthly', icon: CalendarClock },
		{ id: 'semi-annually', label: 'Semi-Annual', icon: CalendarRange },
		{ id: 'yearly', label: 'Annual', icon: CalendarRange }
	];

	// Theme colors for achievement levels with enhanced gradients
	const themeColors = {
		excellent: {
			bg: 'from-emerald-600 to-green-500',
			text: 'text-emerald-50',
			light: 'bg-emerald-50 text-emerald-700',
			progress: 'bg-gradient-to-r from-emerald-500 to-green-400',
			icon: 'text-emerald-500'
		},
		good: {
			bg: 'from-blue-600 to-cyan-500',
			text: 'text-blue-50',
			light: 'bg-blue-50 text-blue-700',
			progress: 'bg-gradient-to-r from-blue-500 to-cyan-400',
			icon: 'text-blue-500'
		},
		average: {
			bg: 'from-amber-600 to-yellow-500',
			text: 'text-amber-50',
			light: 'bg-amber-50 text-amber-700',
			progress: 'bg-gradient-to-r from-amber-500 to-yellow-400',
			icon: 'text-amber-500'
		},
		poor: {
			bg: 'from-rose-600 to-pink-500',
			text: 'text-rose-50',
			light: 'bg-rose-50 text-rose-700',
			progress: 'bg-gradient-to-r from-rose-500 to-pink-400',
			icon: 'text-rose-500'
		}
	};

	function generateKey(period, type) {
		return createSalesTargetAchievementKey(
			user.role === 'ADMIN' ? '' : user.tenantId,
			user._id,
			period,
			type
		);
	}

	async function fetchTargetAchievement(period) {
		isLoading.set(true);
		hasError.set(false);
		progressValue.set(0);

		try {
			const key = generateKey(period, salesType);

			const endpoint =
				salesType !== 'wholesale'
					? '/dashboard/sales-achievement'
					: '/dashboard/wholesale-sales-achievement';

			const result = await fetchWithCache(key, endpoint, {
				period: period
			});

			console.log("Fetched sales achievement data:", result);

			currentAchievement.set(result);

			// Animate progress bar with the new value
			progressValue.set(Math.min(result.achievementPercentage, 100) / 100);
		} catch (error) {
			console.error('Error fetching achievement data:', error);
			hasError.set(true);
			addToast({
				type: 'error',
				message: 'Failed to load sales achievement data',
				duration: 5000
			});
		} finally {
			isLoading.set(false);
		}
	}

	// Get theme based on achievement percentage
	function getTheme(percentage) {
		if (percentage >= 90) return themeColors.excellent;
		if (percentage >= 75) return themeColors.good;
		if (percentage >= 50) return themeColors.average;
		return themeColors.poor;
	}

	// Format numbers with commas and currency symbol
	function formatCurrency(amount) {
		return (
			'NRS ' +
			amount.toLocaleString('en-US', {
				minimumFractionDigits: 0,
				maximumFractionDigits: 0
			})
		);
	}

	// Get appropriate icon and class for trend
	function getTrendInfo(target, actual) {
		if (actual >= target) {
			return {
				icon: TrendingUp,
				class: 'text-emerald-500'
			};
		}
		return {
			icon: TrendingDown,
			class: 'text-rose-500'
		};
	}

	// Function to toggle sales type
	function toggleSalesType(type) {
		salesType = type;
		fetchTargetAchievement($selectedPeriod);
	}

	// Function to change period
	function changePeriod(period) {
		if ($selectedPeriod !== period) {
			selectedPeriod.set(period);
			fetchTargetAchievement(period);
		}
	}

	// Function to refresh data
	function refreshData() {
		fetchTargetAchievement($selectedPeriod);
	}

	// Initialize on component mount
	onMount(() => {
		fetchTargetAchievement($selectedPeriod);
	});
</script>

<section class="space-y-6">
	<!-- Header Card with enhanced gradients and animations -->
	<div
		in:fly={{ y: -20, duration: 600, delay: 100 }}
		class="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-700 to-indigo-600 p-6 shadow-lg"
	>
		<!-- Decorative elements -->
		<div
			class="absolute -top-16 -right-16 h-64 w-64 rotate-12 transform rounded-full bg-white/10 backdrop-blur-xl"
		></div>
		<div
			class="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-white/5 backdrop-blur-xl"
		></div>
		<div
			class="absolute top-1/2 left-1/3 h-20 w-20 rounded-full bg-white/10 backdrop-blur-xl"
		></div>

		<div class="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h2 class="text-3xl font-bold tracking-tight text-white">Sales Performance</h2>
				<p class="mt-1 font-medium text-indigo-100">Target vs. Achievement Metrics</p>
			</div>
			<button
				on:click={refreshData}
				class="flex items-center rounded-full bg-white/15 px-5 py-3 text-sm font-medium text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/25 hover:shadow-lg focus:ring-2 focus:ring-white/50 focus:outline-none"
				aria-label="Refresh data"
			>
				<RefreshCw class="mr-2 h-5 w-5 {$isLoading ? 'animate-spin' : ''}" />
				{$isLoading ? 'Refreshing...' : 'Refresh'}
			</button>
		</div>
	</div>

	<!-- Control Panel with improved styling -->
	<div
		in:fly={{ y: -10, duration: 500, delay: 200 }}
		class="rounded-2xl bg-white p-5 shadow-md ring-1 ring-gray-200/70 transition-shadow duration-300 hover:shadow-lg"
	>
		<div class="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
			<!-- Sales Type Toggle with improved styling -->
			<div class="flex flex-col">
				<label
					for="salesTypeToggle"
					class="mb-2 flex items-center text-sm font-medium text-gray-700"
				>
					<DollarSign class="mr-1 h-4 w-4 text-indigo-500" />
					Sales Type
				</label>
				<div class="flex rounded-lg bg-gray-100 p-1 shadow-inner">
					<button
						on:click={() => toggleSalesType('non-wholesale')}
						class={`flex-1 rounded-md px-4 py-2.5 text-sm font-medium transition-all ${
							salesType === 'non-wholesale'
								? 'bg-white text-indigo-700 shadow-sm'
								: 'text-gray-500 hover:text-gray-700'
						}`}
					>
						Non-Wholesale
					</button>
					<button
						on:click={() => toggleSalesType('wholesale')}
						class={`flex-1 rounded-md px-4 py-2.5 text-sm font-medium transition-all ${
							salesType === 'wholesale'
								? 'bg-white text-indigo-700 shadow-sm'
								: 'text-gray-500 hover:text-gray-700'
						}`}
					>
						Wholesale
					</button>
				</div>
			</div>

			<!-- Period Selector with improved styling -->
			<div class="flex flex-col">
				<label
					for="periodSelector"
					class="mb-2 flex items-center text-sm font-medium text-gray-700"
				>
					<CalendarClock class="mr-1 h-4 w-4 text-indigo-500" />
					Time Period
				</label>
				<div class="flex flex-wrap gap-2">
					{#each periods as period}
						<button
							on:click={() => changePeriod(period.id)}
							class={`flex items-center rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
								$selectedPeriod === period.id
									? 'bg-indigo-100 text-indigo-700 shadow-sm'
									: 'bg-gray-100 text-gray-600 hover:bg-gray-200'
							}`}
						>
							<svelte:component this={period.icon} class="mr-1.5 h-4 w-4" />
							{period.label}
						</button>
					{/each}
				</div>
			</div>
		</div>
	</div>

	<!-- Loading State -->
	{#if $isLoading}
		<div
			class="flex h-72 items-center justify-center rounded-2xl bg-white p-6 shadow-md"
			in:fade={{ duration: 300 }}
		>
			<div class="flex flex-col items-center">
				<div class="relative h-16 w-16">
					<div
						class="absolute inset-0 h-full w-full animate-ping rounded-full bg-indigo-400 opacity-20"
					></div>
					<div
						class="h-16 w-16 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600"
					></div>
				</div>
				<p class="mt-6 text-lg font-medium text-gray-500">Loading performance data...</p>
			</div>
		</div>
		<!-- Error State -->
	{:else if $hasError}
		<div
			in:fly={{ y: 30, duration: 500 }}
			class="flex h-64 items-center justify-center rounded-2xl bg-white p-6 text-gray-500 shadow-md"
		>
			<div class="flex flex-col items-center text-center">
				<AlertCircle class="mb-4 h-10 w-10 text-rose-500" />
				<p class="text-lg font-medium text-gray-700">Failed to load performance data</p>
				<p class="mt-2 text-gray-500">Please try refreshing or check your connection</p>
				<button
					on:click={refreshData}
					class="mt-4 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
				>
					Try Again
				</button>
			</div>
		</div>
		<!-- Main Content -->
	{:else if $currentAchievement}
		{@const data = $currentAchievement}
		{@const theme = getTheme(data.achievementPercentage)}
		{@const trendInfo = getTrendInfo(data.totalTarget, data.totalSales)}

		<div
			in:fly={{ y: 30, duration: 700 }}
			class="rounded-2xl bg-white p-6 shadow-md ring-1 ring-gray-200/70 transition-shadow duration-300 hover:shadow-lg"
		>
			<!-- Main Content Grid -->
			<div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
				<!-- Left Column: Period Info with enhanced styling -->
				<div class="flex flex-col justify-between space-y-5">
					<!-- Period Header with polished styling -->
					<div class="flex items-center gap-4">
						<div class="rounded-xl bg-indigo-50 p-3 shadow-sm {theme.icon}">
							<svelte:component
								this={periods.find((p) => p.id === $selectedPeriod)?.icon}
								size={24}
							/>
						</div>
						<div>
							<h3 class="text-2xl font-bold text-gray-800">
								{periods.find((p) => p.id === $selectedPeriod)?.label} Performance
							</h3>
							<p class="text-gray-500">
								{salesType === 'wholesale' ? 'Wholesale' : 'Non-Wholesale'} Sales
							</p>
						</div>
					</div>

					<!-- Achievement Badge with scale transition -->
					<div
						in:scale={{ duration: 500, delay: 300 }}
						class="inline-flex items-center rounded-full px-4 py-2 {theme.light}"
					>
						<CheckCircle class="mr-2 h-5 w-5" />
						<span class="text-lg font-semibold"
							>{data.achievementPercentage.toFixed(1)}% Achievement</span
						>
					</div>

					<!-- Progress Bar with fixed animation -->
					<div class="relative mt-2">
						<div class="mb-3 flex justify-between text-sm">
							<span class="font-medium text-gray-700">Goal Progress</span>
							<span class="font-semibold {theme.icon}"
								>{data.achievementPercentage.toFixed(1)}%</span
							>
						</div>
						<div class="h-4 w-full overflow-hidden rounded-full bg-gray-100 shadow-inner">
							<div
								class="h-full rounded-full transition-all duration-1000 ease-out {theme.progress}"
								style={`width: ${$progressValue * 100}%`}
							></div>
						</div>
					</div>

					<!-- Performance Level Badge -->
					<div class="mt-auto flex items-center">
						<Award class={`mr-2 h-6 w-6 ${theme.icon}`} />
						<span class="font-semibold text-gray-700">
							{#if data.achievementPercentage >= 90}
								Excellent Performance
							{:else if data.achievementPercentage >= 75}
								Good Performance
							{:else if data.achievementPercentage >= 50}
								Average Performance
							{:else}
								Needs Improvement
							{/if}
						</span>
					</div>
				</div>

				<!-- Middle Column: Stats with enhanced cards -->
				<div class="flex flex-col justify-between space-y-5">
					<h4 class="flex items-center text-lg font-semibold text-gray-700">
						<Clipboard class="mr-2 h-5 w-5 text-indigo-500" />
						Financial Summary
					</h4>

					<!-- Target Card with hover effects -->
					<div
						class="rounded-xl bg-gray-50 p-5 shadow-sm transition-all duration-300 hover:bg-gray-100 hover:shadow-md"
					>
						<div class="flex items-center justify-between">
							<div>
								<p class="text-sm font-medium text-gray-500">Target</p>
								<p class="mt-1 text-2xl font-bold text-gray-800">
									{formatCurrency(data.totalTarget)}
								</p>
							</div>
							<div class="rounded-full bg-indigo-50 p-3">
								<Target class="h-6 w-6 text-indigo-600" />
							</div>
						</div>
					</div>

					<!-- Achieved Card with hover effects -->
					<div
						class="rounded-xl bg-gray-50 p-5 shadow-sm transition-all duration-300 hover:bg-gray-100 hover:shadow-md"
					>
						<div class="flex items-center justify-between">
							<div>
								<p class="text-sm font-medium text-gray-500">Achieved</p>
								<p class="mt-1 text-2xl font-bold text-gray-800">
									{formatCurrency(data.totalSales)}
								</p>
							</div>
							<div class="rounded-full bg-indigo-50 p-3">
								<Clipboard class="h-6 w-6 text-indigo-600" />
							</div>
						</div>
					</div>

					<!-- Achievement Ratio -->
					<div
						class="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md"
					>
						<p class="text-sm font-medium text-gray-500">Ratio (Achieved/Target)</p>
						<p class="mt-1 text-xl font-bold {theme.icon}">
							{(data.totalSales / data.totalTarget).toFixed(2)}x
						</p>
					</div>
				</div>

				<!-- Right Column: Gap Analysis with enhanced styling -->
				<div class="flex flex-col justify-between space-y-5">
					<h4 class="flex items-center text-lg font-semibold text-gray-700">
						<BarChart4 class="mr-2 h-5 w-5 text-indigo-500" />
						Gap Analysis
					</h4>

					<!-- Gap Card with improved visuals -->
					<div
						in:fade={{ duration: 500, delay: 400 }}
						class="flex items-center justify-between rounded-xl border border-gray-100 p-5 shadow-sm transition-all duration-300 hover:shadow-md"
					>
						<div>
							<p class="text-sm font-medium text-gray-500">Performance Gap</p>
							<p
								class={`mt-1 text-2xl font-bold ${data.totalTarget > data.totalSales ? 'text-rose-600' : 'text-emerald-600'}`}
							>
								{formatCurrency(Math.abs(data.totalTarget - data.totalSales))}
							</p>
							<p
								class={`mt-1 text-sm ${data.totalTarget > data.totalSales ? 'text-rose-600' : 'text-emerald-600'}`}
							>
								{data.totalTarget > data.totalSales ? 'Under target' : 'Over target'}
							</p>
						</div>
						<div
							class={`rounded-full p-4 ${data.totalTarget > data.totalSales ? 'bg-rose-50' : 'bg-emerald-50'}`}
						>
							<svelte:component this={trendInfo.icon} class={`h-10 w-10 ${trendInfo.class}`} />
						</div>
					</div>

					<!-- Performance Indicator Card with enhanced styling -->
					<div
						in:fade={{ duration: 500, delay: 500 }}
						class="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-md"
					>
						<div class={`bg-gradient-to-r px-4 py-3 ${theme.bg}`}>
							<p class="flex items-center font-medium text-white">
								<Award class="mr-2 h-5 w-5" />
								Performance Assessment
							</p>
						</div>
						<div class="p-5">
							<div class="flex items-center gap-3">
								{#if data.achievementPercentage >= 90}
									<CheckCircle class="h-6 w-6 text-emerald-500" />
									<p class="text-xl font-bold text-gray-800">Excellent</p>
								{:else if data.achievementPercentage >= 75}
									<CheckCircle class="h-6 w-6 text-blue-500" />
									<p class="text-xl font-bold text-gray-800">Good</p>
								{:else if data.achievementPercentage >= 50}
									<AlertCircle class="h-6 w-6 text-amber-500" />
									<p class="text-xl font-bold text-gray-800">Average</p>
								{:else}
									<AlertCircle class="h-6 w-6 text-rose-500" />
									<p class="text-xl font-bold text-gray-800">Needs Improvement</p>
								{/if}
							</div>
							<p class="mt-2 text-sm text-gray-500">
								{#if data.achievementPercentage >= 90}
									Exceeding expectations with stellar results!
								{:else if data.achievementPercentage >= 75}
									On track with solid performance.
								{:else if data.achievementPercentage >= 50}
									Making progress but room for growth.
								{:else}
									Significant improvement needed to meet targets.
								{/if}
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- No Data State -->
	{:else}
		<div
			in:fly={{ y: 30, duration: 500 }}
			class="flex h-64 items-center justify-center rounded-2xl bg-white p-6 text-gray-500 shadow-md"
		>
			<div class="flex flex-col items-center text-center">
				<BarChart4 class="mb-4 h-10 w-10 text-gray-400" />
				<p class="text-lg font-medium text-gray-700">No data available for the selected period</p>
				<p class="mt-2 text-gray-500">Try selecting a different time period or sales type</p>
			</div>
		</div>
	{/if}
</section>
