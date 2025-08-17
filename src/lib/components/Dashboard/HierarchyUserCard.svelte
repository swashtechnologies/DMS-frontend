<!-- HierarchyUserCard.svelte -->
<script>
	import { onMount } from 'svelte';
	import {
		Target,
		CreditCard,
		Award,
		Footprints,
		Calendar,
		XCircle,
		CheckCircle,
		Zap,
		Mail,
		Smartphone,
		ChevronRight,
		User,
		Building,
		MapPin
	} from 'lucide-svelte';
	import Avatar from '../Avatar.svelte';
	import { fetchWithCache } from '$lib/cache';
	import MetricBadge from './MetricBadge.svelte';

	// Props
	export let user = {};
	export let isWholesaleView = false;
	export let onPress = () => {};

	// State
	let statistics = null;
	let loading = true;
	let error = null;

	// Helper functions
	const formatPercentage = (value) => {
		if (value === undefined || value === null) return '0.00%';
		return `${parseFloat(value).toFixed(2)}%`;
	};

	const formatCurrency = (value) => {
		if (value === undefined || value === null) return 'Rs 0';
		return `Rs ${parseFloat(value).toLocaleString()}`;
	};

	// Enhanced color scheme with higher contrast
	const getAchievementColor = (percentage) => {
		if (!percentage || isNaN(parseFloat(percentage))) return { bg: '#94a3b8', text: '#f8fafc' }; // slate-400
		const value = parseFloat(percentage);
		if (value >= 100) return { bg: '#10b981', text: '#f0fdfa' }; // emerald-500
		if (value >= 85) return { bg: '#0ea5e9', text: '#f0f9ff' }; // sky-500
		if (value >= 70) return { bg: '#6366f1', text: '#eef2ff' }; // indigo-500
		return { bg: '#f43f5e', text: '#fff1f2' }; // rose-500
	};

	const getBadgeStatus = (percentage) => {
		if (!percentage || isNaN(parseFloat(percentage))) return 'No Data';
		const value = parseFloat(percentage);
		if (value >= 100) return 'Excellent';
		if (value >= 85) return 'Good';
		if (value >= 70) return 'Average';
		return 'Needs Improvement';
	};

	const isEndpointRole = (role, isWholesaleView) => {
		return (isWholesaleView && role === 'STL') || (!isWholesaleView && role === 'DSE');
	};

	// Safe access helper
	const safeGet = (obj, path, defaultValue = null) => {
		if (!obj) return defaultValue;
		const keys = Array.isArray(path) ? path : path.split('.');
		let result = obj;
		for (const key of keys) {
			if (result === null || result === undefined) return defaultValue;
			result = result[key];
		}
		return result !== undefined ? result : defaultValue;
	};

	// Fetch data
	const fetchStatsForUser = async (userData) => {
		if (!userData) {
			throw new Error('No user data provided');
		}

		const _id = safeGet(userData, '_id', '');
		const role = safeGet(userData, 'role', '');
		const tenantId =
			safeGet(userData, 'tenantId._id') ||
			safeGet(userData, 'tenantId.id') ||
			safeGet(userData, 'tenantId');

		if (!_id) {
			throw new Error('User ID is required');
		}

		const isEndpoint = isEndpointRole(role, isWholesaleView);

		const targetAchievementUrl = !isWholesaleView
			? '/dashboard/sales-achievement'
			: '/dashboard/wholesale-sales-achievement';

		const callageStatisticsUrl = !isWholesaleView
			? '/dashboard/callage-statistics'
			: '/dashboard/wholesale-callage-statistics';

		const targetAchievementKey = isEndpoint
			? `target-achievement-${_id}-${role}-${isWholesaleView}`
			: `wholesale-target-achievement-${_id}-${role}-${isWholesaleView}`;

		const callageStatisticsKey = isEndpoint
			? `callage-statistics-${_id}-${role}-${isWholesaleView}`
			: `wholesale-callage-statistics-${_id}-${role}-${isWholesaleView}`;

		try {
			const [targetAchievement, callageStatistics] = await Promise.all([
				fetchWithCache(
					targetAchievementKey,
					targetAchievementUrl,
					{ userId: _id, tenantId, period: 'monthly' },
					1
				),
				fetchWithCache(
					callageStatisticsKey,
					callageStatisticsUrl,
					{ userId: _id, tenantId, period: 'daily' },
					1
				)
			]);

			return {
				targetAchievement: targetAchievement || {},
				callageStatistics: callageStatistics || {}
			};
		} catch (err) {
			console.error(`Error fetching data for user ${_id}:`, err);
			return { targetAchievement: {}, callageStatistics: {} };
		}
	};

	onMount(async () => {
		try {
			if (!user || !safeGet(user, '_id')) {
				throw new Error('Invalid user data');
			}

			console.log('Fetching statistics for user ', safeGet(user, '_id'), safeGet(user, 'role'));
			const stats = await fetchStatsForUser(user);
			console.log('Statistics for user ', safeGet(user, '_id'), safeGet(user, 'role'), stats);
			statistics = stats;
		} catch (err) {
			console.error('Error fetching statistics:', err);
			error = 'Failed to load user statistics';
		} finally {
			loading = false;
		}
	});

	// Computed properties - with safe access
	$: achievementPercentage = safeGet(statistics, 'targetAchievement.achievementPercentage');
	$: displayName = safeGet(user, 'username') || safeGet(user, 'name') || 'Unnamed';
	$: totalSales = safeGet(statistics, 'targetAchievement.totalSales', 0);
	$: totalTarget = safeGet(statistics, 'targetAchievement.totalTarget', 0);
	$: totalVisits = safeGet(statistics, 'callageStatistics.totalVisits', 0);
	$: productiveVisits = safeGet(statistics, 'callageStatistics.productiveVisits', 0);
	$: unproductiveVisits = safeGet(statistics, 'callageStatistics.unproductiveVisits', 0);
	$: scheduledVisits = safeGet(statistics, 'callageStatistics.scheduledVisits', 0);
	$: avgLinesPerCall = safeGet(statistics, 'callageStatistics.avgLinesPerCall', 0);
	$: productivityRatio =
		totalVisits > 0 && !isNaN(productiveVisits)
			? ((productiveVisits / totalVisits) * 100).toFixed(1)
			: '0.0';
	$: achievementColorStyle = getAchievementColor(achievementPercentage);
	$: productivityColorStyle = getAchievementColor(productivityRatio);
	$: achievementStatus = getBadgeStatus(achievementPercentage);
	$: tenantName = safeGet(user, 'tenantId.name') || 'N/A';
	$: location = safeGet(user, 'address.city') || safeGet(user, 'city') || 'N/A';
	$: cardStyles = !loading ? 'cursor-pointer' : '';
	$: userId = safeGet(user, '_id', 'N/A');
	$: userRole = safeGet(user, 'role', '');
	$: userEmail = safeGet(user, 'email', '');
	$: userPhone = safeGet(user, 'phoneNumber', '');
	$: userProfilePicture = safeGet(user, 'profilePicture', '');
</script>

<!-- Main Card Container with proper click handling -->
<div
	class="mx-auto my-6 max-w-5xl transform overflow-hidden rounded-2xl bg-white shadow-xl transition-all hover:shadow-2xl {cardStyles}"
	on:click|stopPropagation={() => {
		if (!loading) onPress();
	}}
	on:keydown={(e) => {
		if (e.key === 'Enter' && !loading) onPress();
	}}
	tabindex="0"
	role="button"
	aria-pressed="false"
>
	{#if loading}
		<div class="flex h-64 items-center justify-center p-8">
			<div class="text-center">
				<div
					class="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600"
				></div>
				<p class="text-lg font-medium text-slate-700">Loading user data...</p>
			</div>
		</div>
	{:else if error}
		<div class="flex h-64 items-center justify-center bg-red-50 p-8">
			<div class="text-center">
				<XCircle size={40} class="mx-auto mb-4 text-red-500" />
				<p class="text-lg font-medium text-red-700">{error}</p>
				<button
					class="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
					on:click|stopPropagation={() => {
						loading = true;
						error = null;
						setTimeout(async () => {
							try {
								const stats = await fetchStatsForUser(user);
								statistics = stats;
								error = null;
							} catch (err) {
								error = 'Failed to load user statistics';
							} finally {
								loading = false;
							}
						}, 500);
					}}
				>
					Retry
				</button>
			</div>
		</div>
	{:else}
		<!-- Card Header - Enhanced with better contrast and layout -->
		<div class="bg-gradient-to-r from-indigo-800 to-indigo-900 p-6">
			<div class="flex flex-wrap items-center justify-between gap-6">
				<div class="flex-1">
					<div
						class="mb-2 inline-flex items-center rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-sm"
					>
						{userRole || 'Outlet'}
					</div>
					<h2 class="mb-2 text-3xl font-extrabold tracking-tight text-white">{displayName}</h2>

					<div class="flex flex-wrap gap-3">
						{#if tenantName !== 'N/A'}
							<div
								class="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
							>
								<Building size={12} class="mr-1" />
								{tenantName}
							</div>
						{/if}
						{#if location !== 'N/A'}
							<div
								class="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
							>
								<MapPin size={12} class="mr-1" />
								{location}
							</div>
						{/if}
						<div
							class="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
						>
							ID: {userId}
						</div>
					</div>
				</div>

				<div class="relative h-32 w-32">
					<!-- Outer ring with subtle gradient -->
					<div
						class="absolute inset-0 rounded-full bg-gradient-to-br from-white to-slate-100 shadow-lg"
					></div>

					<!-- Progress ring - dynamically sized based on achievement -->
					<svg class="absolute inset-0" viewBox="0 0 100 100">
						<circle cx="50" cy="50" r="46" fill="none" stroke="#e2e8f0" stroke-width="8" />
						<circle
							cx="50"
							cy="50"
							r="46"
							fill="none"
							stroke={achievementColorStyle.bg}
							stroke-width="8"
							stroke-linecap="round"
							stroke-dasharray="289.027"
							stroke-dashoffset={289.027 *
								(1 -
									(achievementPercentage && !isNaN(parseFloat(achievementPercentage))
										? Math.min(parseFloat(achievementPercentage), 100) / 100
										: 0))}
							transform="rotate(-90 50 50)"
						/>
					</svg>

					<!-- Inner content with percentage -->
					<div class="absolute inset-0 flex flex-col items-center justify-center rounded-full p-2">
						<div class="text-3xl font-extrabold" style="color: {achievementColorStyle.bg}">
							{formatPercentage(achievementPercentage)}
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Card Body - Improved layout and contrast -->
		<div class="p-6 lg:p-8">
			<!-- User Info Section - Better organized -->
			<div class="mb-8 flex flex-wrap items-center gap-6 border-b border-slate-200 pb-8">
				<div
					class="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-slate-100 shadow-inner"
				>
					{#if userProfilePicture}
						<Avatar name={displayName} imageUrl={userProfilePicture} />
					{:else}
						<User size={42} class="text-slate-500" />
					{/if}
				</div>
				<div class="flex-1">
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						{#if userEmail}
							<div class="flex items-center rounded-lg bg-slate-100 p-3 shadow-sm">
								<div
									class="mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100"
								>
									<Mail size={20} class="text-indigo-700" />
								</div>
								<span class="text-sm font-medium text-slate-800">{userEmail}</span>
							</div>
						{/if}
						{#if userPhone}
							<div class="flex items-center rounded-lg bg-slate-100 p-3 shadow-sm">
								<div
									class="mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100"
								>
									<Smartphone size={20} class="text-indigo-700" />
								</div>
								<span class="text-sm font-medium text-slate-800">{userPhone}</span>
							</div>
						{/if}
					</div>
				</div>
			</div>

			<!-- Sales Performance Section - Enhanced contrast and visual hierarchy -->
			<div class="mb-8">
				<div class="mb-6 flex items-center">
					<div class="h-px flex-grow bg-slate-200"></div>
					<h3 class="px-4 text-base font-bold tracking-wider text-slate-700 uppercase">
						Sales Performance
					</h3>
					<div class="h-px flex-grow bg-slate-200"></div>
				</div>

				<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
					<!-- Target Metric -->
					<div class="flex flex-col overflow-hidden rounded-xl bg-slate-50 shadow-sm">
						<div class="flex items-center gap-3 bg-slate-100 p-4">
							<div class="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100">
								<Target size={24} class="text-indigo-700" />
							</div>
							<h4 class="text-lg font-bold text-slate-700">Target</h4>
						</div>
						<div class="flex flex-1 flex-col items-center justify-center p-6">
							<div class="text-2xl font-bold text-slate-900">{formatCurrency(totalTarget)}</div>
						</div>
					</div>

					<!-- Sales Metric -->
					<div class="flex flex-col overflow-hidden rounded-xl bg-slate-50 shadow-sm">
						<div class="flex items-center gap-3 bg-slate-100 p-4">
							<div class="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100">
								<CreditCard size={24} class="text-indigo-700" />
							</div>
							<h4 class="text-lg font-bold text-slate-700">Sales</h4>
						</div>
						<div class="flex flex-1 flex-col items-center justify-center p-6">
							<div class="text-2xl font-bold text-slate-900">{formatCurrency(totalSales)}</div>
						</div>
					</div>

					<!-- Achievement Metric -->
					<div
						class="flex flex-col overflow-hidden rounded-xl shadow-sm"
						style="background-color: {achievementColorStyle.bg};"
					>
						<div
							class="flex items-center gap-3 p-4"
							style="background-color: {achievementColorStyle.bg}; filter: brightness(0.9)"
						>
							<div class="flex h-12 w-12 items-center justify-center rounded-lg bg-white/20">
								<Award size={24} style="color: {achievementColorStyle.text}" />
							</div>
							<h4 class="text-lg font-bold" style="color: {achievementColorStyle.text}">
								Achievement
							</h4>
						</div>
						<div class="flex flex-1 flex-col items-center justify-center p-6">
							<div class="text-2xl font-bold" style="color: {achievementColorStyle.text}">
								{formatPercentage(achievementPercentage)}
							</div>
							<div
								class="mt-1 text-sm font-medium"
								style="color: {achievementColorStyle.text}; opacity: 0.9"
							>
								{achievementStatus}
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Visit Analytics Section - Improved layout -->
			<div class="mb-8">
				<div class="mb-6 flex items-center">
					<div class="h-px flex-grow bg-slate-200"></div>
					<h3 class="px-4 text-base font-bold tracking-wider text-slate-700 uppercase">
						Visit Analytics
					</h3>
					<div class="h-px flex-grow bg-slate-200"></div>
				</div>

				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
					<!-- Scheduled Visits -->
					<div class="flex items-center gap-4 rounded-xl bg-slate-50 p-4 shadow-sm">
						<div class="flex h-14 w-14 items-center justify-center rounded-lg bg-indigo-100">
							<Calendar size={28} class="text-indigo-700" />
						</div>
						<div>
							<div class="text-lg font-bold text-slate-900">{scheduledVisits}</div>
							<div class="text-xs font-medium text-slate-600">Scheduled Visits</div>
						</div>
					</div>

					<!-- Total Visits -->
					<div class="flex items-center gap-4 rounded-xl bg-slate-50 p-4 shadow-sm">
						<div class="flex h-14 w-14 items-center justify-center rounded-lg bg-indigo-100">
							<Footprints size={28} class="text-indigo-700" />
						</div>
						<div>
							<div class="text-lg font-bold text-slate-900">{totalVisits}</div>
							<div class="text-xs font-medium text-slate-600">Total Visits</div>
						</div>
					</div>

					<!-- Productive Visits -->
					<div class="flex items-center gap-4 rounded-xl bg-slate-50 p-4 shadow-sm">
						<div class="flex h-14 w-14 items-center justify-center rounded-lg bg-green-100">
							<CheckCircle size={28} class="text-green-700" />
						</div>
						<div>
							<div class="text-lg font-bold text-slate-900">{productiveVisits}</div>
							<div class="text-xs font-medium text-slate-600">Productive Visits</div>
						</div>
					</div>

					<!-- Unproductive Visits -->
					<div class="flex items-center gap-4 rounded-xl bg-slate-50 p-4 shadow-sm">
						<div class="flex h-14 w-14 items-center justify-center rounded-lg bg-red-100">
							<XCircle size={28} class="text-red-700" />
						</div>
						<div>
							<div class="text-lg font-bold text-slate-900">{unproductiveVisits}</div>
							<div class="text-xs font-medium text-slate-600">Unproductive</div>
						</div>
					</div>

					<!-- Productivity -->
					<div
						class="flex items-center gap-4 rounded-xl p-4 shadow-sm"
						style="background-color: {productivityColorStyle.bg};"
					>
						<div class="flex h-14 w-14 items-center justify-center rounded-lg bg-white/20">
							<Zap size={28} style="color: {productivityColorStyle.text}" />
						</div>
						<div>
							<div class="text-lg font-bold" style="color: {productivityColorStyle.text}">
								{productivityRatio}%
							</div>
							<div
								class="text-xs font-medium"
								style="color: {productivityColorStyle.text}; opacity: 0.9"
							>
								Productivity
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Card Footer - Improved button styling -->
			<div class="flex justify-center pt-4">
				<button
					class="group flex items-center rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 px-8 py-4 font-bold text-white shadow-md transition-all hover:from-indigo-700 hover:to-indigo-800 hover:shadow-lg focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
					on:click|stopPropagation={onPress}
				>
					<span class="mr-3 text-base tracking-wide">Explore Details</span>
					<ChevronRight size={20} class="transition-transform group-hover:translate-x-1" />
				</button>
			</div>
		</div>
	{/if}
</div>
