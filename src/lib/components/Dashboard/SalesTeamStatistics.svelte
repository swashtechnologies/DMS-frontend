<script>
	import { fly, fade } from 'svelte/transition';
	import {
		Users,
		UserCheck,
		UserCog,
		Building,
		Award,
		Store,
		ChartBar,
		Map,
		Activity,
		Clock
	} from 'lucide-svelte';
	import { writable } from 'svelte/store';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { fetchWithCache } from '$lib/cache';
	import { onMount } from 'svelte';

	const endpoint = '/dashboard/sales-team-statistics';

	// Updated data structure to include status information
	let salesTeamData = writable({
		nsm: { total: 0, active: 0, inactive: 0, onleave: 0 },
		rsm: { total: 0, active: 0, inactive: 0, onleave: 0 },
		asm: { total: 0, active: 0, inactive: 0, onleave: 0 },
		stl: { total: 0, active: 0, inactive: 0, onleave: 0 },
		dist: { total: 0, active: 0, inactive: 0, onleave: 0 },
		dse: { total: 0, active: 0, inactive: 0, onleave: 0 },
		outlets: { total: 0, active: 0, inactive: 0 }
	});

	// Modal state
	let showPersonnelModal = false;
	let selectedRole = '';
	let selectedStatus = '';

	// Define role hierarchy
	const roleHierarchy = ['admin', 'nsm', 'rsm', 'asm', 'stl', 'dist', 'dse', 'outlets'];

	// Function to get accessible roles based on user role
	function getAccessibleRoles(userRole) {
		const userRoleIndex = roleHierarchy.indexOf(userRole?.toLowerCase());
		if (userRoleIndex === -1) return [];

		// User can only see their role and below in hierarchy
		return roleHierarchy.slice(userRoleIndex);
	}

	// Function to filter data based on user role
	function getFilteredData(data, userRole) {
		const accessibleRoles = getAccessibleRoles(userRole);
		const filteredData = {};

		for (const role of accessibleRoles) {
			if (data[role]) {
				filteredData[role] = data[role];
			}
		}

		return filteredData;
	}

	// Function to get personnel data (excluding outlets)
	function getPersonnelData(data) {
		const personnelData = {};
		for (const [key, value] of Object.entries(data)) {
			if (key !== 'outlets') {
				personnelData[key] = value;
			}
		}
		return personnelData;
	}

	// Function to handle status click
	function handleStatusClick(role, status) {
		selectedRole = role;
		selectedStatus = status;
		showPersonnelModal = true;
	}

	// Function to get status color
	function getStatusColor(status) {
		switch (status) {
			case 'active':
				return 'text-emerald-500';
			case 'inactive':
				return 'text-red-500';
			case 'onleave':
				return 'text-amber-500';
			default:
				return 'text-gray-500';
		}
	}

	// Function to get status background color
	function getStatusBgColor(status) {
		switch (status) {
			case 'active':
				return 'bg-emerald-100 hover:bg-emerald-200';
			case 'inactive':
				return 'bg-red-100 hover:bg-red-200';
			case 'onleave':
				return 'bg-amber-100 hover:bg-amber-200';
			default:
				return 'bg-gray-100 hover:bg-gray-200';
		}
	}

	// Function to determine card background gradient
	function getCardGradient(key) {
		switch (key) {
			case 'nsm':
				return 'from-indigo-50 to-purple-50';
			case 'rsm':
				return 'from-blue-50 to-indigo-50';
			case 'asm':
				return 'from-sky-50 to-blue-50';
			case 'stl':
				return 'from-cyan-50 to-sky-50';
			case 'dse':
				return 'from-teal-50 to-cyan-50';
			case 'dist':
				return 'from-emerald-50 to-teal-50';
			case 'outlets':
				return 'from-green-50 to-emerald-50';
			default:
				return 'from-white to-gray-50';
		}
	}

	// Function to determine card icon background gradient
	function getIconGradient(key) {
		switch (key) {
			case 'nsm':
				return 'from-indigo-100 to-purple-100';
			case 'rsm':
				return 'from-blue-100 to-indigo-100';
			case 'asm':
				return 'from-sky-100 to-blue-100';
			case 'stl':
				return 'from-cyan-100 to-sky-100';
			case 'dse':
				return 'from-teal-100 to-cyan-100';
			case 'dist':
				return 'from-emerald-100 to-teal-100';
			case 'outlets':
				return 'from-green-100 to-emerald-100';
			default:
				return 'from-blue-100 to-indigo-100';
		}
	}

	// Function to get icon color
	function getIconColor(key) {
		switch (key) {
			case 'nsm':
				return 'text-indigo-600';
			case 'rsm':
				return 'text-blue-600';
			case 'asm':
				return 'text-sky-600';
			case 'stl':
				return 'text-cyan-600';
			case 'dse':
				return 'text-teal-600';
			case 'dist':
				return 'text-emerald-600';
			case 'outlets':
				return 'text-green-600';
			default:
				return 'text-blue-600';
		}
	}

	// Function to get text gradient
	function getTextGradient(key) {
		switch (key) {
			case 'nsm':
				return 'from-indigo-600 to-purple-500';
			case 'rsm':
				return 'from-blue-600 to-indigo-500';
			case 'asm':
				return 'from-sky-600 to-blue-500';
			case 'stl':
				return 'from-cyan-600 to-sky-500';
			case 'dse':
				return 'from-teal-600 to-cyan-500';
			case 'dist':
				return 'from-emerald-600 to-teal-500';
			case 'outlets':
				return 'from-green-600 to-emerald-500';
			default:
				return 'from-blue-600 to-indigo-500';
		}
	}

	// Function to get progress bar gradient
	function getProgressGradient(key) {
		switch (key) {
			case 'nsm':
				return 'from-indigo-500 to-purple-500';
			case 'rsm':
				return 'from-blue-500 to-indigo-500';
			case 'asm':
				return 'from-sky-500 to-blue-500';
			case 'stl':
				return 'from-cyan-500 to-sky-500';
			case 'dse':
				return 'from-teal-500 to-cyan-500';
			case 'dist':
				return 'from-emerald-500 to-teal-500';
			case 'outlets':
				return 'from-green-500 to-emerald-500';
			default:
				return 'from-blue-500 to-indigo-500';
		}
	}

	// Reactive statement to get filtered data based on user role
	$: filteredData = getFilteredData($salesTeamData, $userStore?.role);
	// Reactive statement to get personnel data (excluding outlets)
	$: personnelData = getPersonnelData(filteredData);

	onMount(async () => {
		// Fetch sales team statistics data
		try {
			const response = await fetchWithCache(
				'salesTeamStatistics',
				'/dashboard/sales-team-statistics'
			);
			console.log('Sales Team Statistics ', response);
			salesTeamData.set(response);
		} catch (error) {
			console.error('Error fetching sales team statistics:', error);
		}
	});
</script>

<!-- Sales Team Statistics Section -->
<section class="space-y-8 rounded-3xl bg-gradient-to-br from-gray-50 to-slate-100 p-6 shadow-xl">
	<div
		class="flex items-center justify-between rounded-2xl border border-gray-200 bg-gradient-to-r from-white to-slate-50 p-6 shadow-lg"
		in:fly={{ y: -20, duration: 500 }}
	>
		<div class="flex items-center gap-4">
			<div class="rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 p-3 shadow-md">
				<ChartBar size={24} class="text-white" />
			</div>
			<h2
				class="bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-3xl font-bold text-transparent"
			>
				Sales Team Overview
			</h2>
		</div>
		<div
			class="flex items-center gap-3 rounded-full border border-blue-100 bg-blue-50 px-5 py-2.5 text-sm font-semibold text-blue-700 shadow-sm"
		>
			<Activity size={18} class="text-blue-600" />
			<span>Real-time Statistics</span>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
		{#each Object.entries(filteredData) as [key, data], i}
			<div
				in:fly={{ y: 20, duration: 400, delay: i * 80 }}
				class="group relative overflow-hidden rounded-2xl border border-gray-200 bg-gradient-to-b {getCardGradient(
					key
				)} p-6 shadow-lg transition-all duration-300 hover:translate-y-[-4px] hover:shadow-xl"
			>
				<div
					class="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-gradient-to-br {getProgressGradient(
						key
					)} opacity-5 transition-opacity duration-300 group-hover:opacity-10"
				></div>

				<div class="relative z-10 flex flex-col items-center justify-center space-y-5">
					<div
						class="rounded-xl border border-gray-200 bg-gradient-to-br {getIconGradient(
							key
						)} p-4 shadow-sm transition-all duration-300 group-hover:shadow-md"
					>
						{#if key === 'dse'}
							<Users class="h-8 w-8 {getIconColor(key)}" />
						{:else if key === 'stl'}
							<UserCheck class="h-8 w-8 {getIconColor(key)}" />
						{:else if key === 'asm'}
							<UserCog class="h-8 w-8 {getIconColor(key)}" />
						{:else if key === 'rsm'}
							<Building class="h-8 w-8 {getIconColor(key)}" />
						{:else if key === 'nsm'}
							<Award class="h-8 w-8 {getIconColor(key)}" />
						{:else if key === 'dist'}
							<Map class="h-8 w-8 {getIconColor(key)}" />
						{:else}
							<Store class="h-8 w-8 {getIconColor(key)}" />
						{/if}
					</div>

					<h3 class="text-center text-sm font-semibold tracking-wide text-gray-700 uppercase">
						{key === 'dse'
							? 'District Sales Executives'
							: key === 'stl'
								? 'Sales Team Leaders'
								: key === 'asm'
									? 'Area Sales Managers'
									: key === 'rsm'
										? 'Regional Sales Managers'
										: key === 'nsm'
											? 'National Sales Managers'
											: key === 'dist'
												? 'Distributors'
												: 'Outlets'}
					</h3>

					<div
						class="bg-gradient-to-r {getTextGradient(
							key
						)} bg-clip-text text-4xl font-bold text-transparent"
					>
						{data.total}
					</div>

					<!-- Status indicators - clickable -->
					<div class="flex w-full flex-wrap justify-center gap-2">
						<button
							class="flex items-center gap-1 rounded-full px-3 py-1 transition-colors duration-200 {getStatusBgColor(
								'active'
							)} cursor-pointer"
							on:click={() => handleStatusClick(key, 'active')}
						>
							<span class="h-2 w-2 rounded-full bg-emerald-500"></span>
							<span class="text-xs font-medium text-emerald-700">Active: {data.active}</span>
						</button>

						<button
							class="flex items-center gap-1 rounded-full px-3 py-1 transition-colors duration-200 {getStatusBgColor(
								'inactive'
							)} cursor-pointer"
							on:click={() => handleStatusClick(key, 'inactive')}
						>
							<span class="h-2 w-2 rounded-full bg-red-500"></span>
							<span class="text-xs font-medium text-red-700">Inactive: {data.inactive}</span>
						</button>

						{#if key !== 'outlets'}
							<button
								class="flex items-center gap-1 rounded-full px-3 py-1 transition-colors duration-200 {getStatusBgColor(
									'onleave'
								)} cursor-pointer"
								on:click={() => handleStatusClick(key, 'onleave')}
							>
								<span class="h-2 w-2 rounded-full bg-amber-500"></span>
								<span class="text-xs font-medium text-amber-700">On Leave: {data.onleave}</span>
							</button>
						{/if}
					</div>

					<div class="mt-2 h-2 w-full rounded-full bg-gray-100">
						<div
							class="h-full rounded-full bg-gradient-to-r {getProgressGradient(key)}"
							style="width: {Math.min((data.active / data.total) * 100, 100) || 0}%"
						></div>
					</div>
					<div class="text-xs text-gray-500">
						{Math.round((data.active / data.total) * 100) || 0}% Active
					</div>
				</div>
			</div>
		{/each}
	</div>

	<!-- Summary Stats Card -->
	<div
		class="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg"
		in:fly={{ y: 20, duration: 400, delay: 600 }}
	>
		<div class="mb-4 flex items-center justify-between">
			<h3 class="text-lg font-semibold text-gray-800">Personnel Status Summary</h3>
			<div class="flex items-center gap-2 text-sm text-gray-500">
				<Clock size={16} />
				<span>Updated just now</span>
			</div>
		</div>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
			<div class="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
				<div class="mb-2 flex items-center justify-between">
					<span class="text-sm font-medium text-emerald-700">Active Personnel</span>
					<div class="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100">
						<div class="h-3 w-3 rounded-full bg-emerald-500"></div>
					</div>
				</div>
				<div class="text-2xl font-bold text-emerald-700">
					{Object.values(personnelData).reduce((acc, data) => acc + data.active, 0)}
				</div>
			</div>

			<div class="rounded-xl border border-red-100 bg-red-50 p-4">
				<div class="mb-2 flex items-center justify-between">
					<span class="text-sm font-medium text-red-700">Inactive Personnel</span>
					<div class="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
						<div class="h-3 w-3 rounded-full bg-red-500"></div>
					</div>
				</div>
				<div class="text-2xl font-bold text-red-700">
					{Object.values(personnelData).reduce((acc, data) => acc + data.inactive, 0)}
				</div>
			</div>

			<div class="rounded-xl border border-amber-100 bg-amber-50 p-4">
				<div class="mb-2 flex items-center justify-between">
					<span class="text-sm font-medium text-amber-700">Personnel On Leave</span>
					<div class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100">
						<div class="h-3 w-3 rounded-full bg-amber-500"></div>
					</div>
				</div>
				<div class="text-2xl font-bold text-amber-700">
					{Object.values(personnelData)
						.filter((data) => 'onleave' in data)
						.reduce((acc, data) => acc + data.onleave, 0)}
				</div>
			</div>
		</div>
	</div>
</section>

<!-- Personnel Detail Modal -->
{#if showPersonnelModal}
	<!-- 
		<PersonnelDetailModal 
		bind:show={showPersonnelModal} 
		role={selectedRole} 
		status={selectedStatus}
		userRole={$userStore?.role}
		tenantId={$userStore?.tenantId}
		userId={$userStore?.userId}
	/>
	-->
{/if}
