<script>
	import { onMount } from 'svelte';
	import { writable, get } from 'svelte/store';
	import {
		Calendar,
		Search,
		ChevronDown,
		X,
		Filter,
		CalendarRange,
		Building,
		Users,
		CheckCircle2,
		XCircle,
		Clock,
		Ban,
		Settings,
		Layers,
		SlidersHorizontal
	} from 'lucide-svelte';
	import { slide } from 'svelte/transition';
	import fetchUsers from '../../UserManagement/services/fetchUsers';
	import fetchTenants from '../../TenantManagement/services/fetchTenants';
	import SearchableSelectField from '$lib/components/Form/SearchableSelectField.svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import { createEventDispatcher } from 'svelte';
	import { fade } from 'svelte/transition';

	// Hierarchy definition
	const hierarchyList = ['ADMIN', 'NSM', 'RSM', 'ASM', 'STL', 'DIST', 'DSE'];
	const hierarchyLabels = {
		ADMIN: 'Admin',
		NSM: 'National Sales Manager',
		RSM: 'Regional Sales Manager',
		ASM: 'Area Sales Manager',
		STL: 'Sales Team Leader',
		DIST: 'Distributor',
		DSE: 'Distributor Sales Executive'
	};

	// Status options
	const statusOptions = [
		{ value: 'PENDING', label: 'Pending', icon: Clock, color: 'text-yellow-500' },
		{ value: 'APPROVED', label: 'Approved', icon: CheckCircle2, color: 'text-green-500' },
		{ value: 'REJECTED', label: 'Rejected', icon: XCircle, color: 'text-red-500' },
		{ value: 'CANCELLED', label: 'Cancelled', icon: Ban, color: 'text-gray-500' }
	];

	const dispatch = createEventDispatcher();

	// Date helpers
	const formatDate = (d) => d.toISOString().split('T')[0];
	const today = new Date();
	const lastMonth = new Date(today);
	lastMonth.setMonth(today.getMonth() - 1);

	// Individual filter variables
	let tenantId = '';
	let nsmId = '';
	let rsmId = '';
	let asmId = '';
	let stlId = '';
	let distId = '';
	let dseId = '';
	let startDate = formatDate(lastMonth);
	let endDate = formatDate(today);
	let selectedStatuses = [];
	let showHierarchyFilters = true; // New flag to control hierarchy filtering

	// Option lists
	const tenantsList = writable([]);
	const NSMList = writable([]);
	const RSMList = writable([]);
	const ASMList = writable([]);
	const STLList = writable([]);
	const DISTList = writable([]);
	const DSEList = writable([]);

	let currentUser;
	let currentUserLevel = 0;
	let isLoading = true;
	let isFilterExpanded = false;
	let activeTab = 'general'; // 'general', 'hierarchy', 'status'

	// Create a store for all filters
	let filters = {
		tenantId,
		nsmId,
		rsmId,
		asmId,
		stlId,
		distId,
		dseId,
		startDate,
		endDate,
		statuses: selectedStatuses,
		includeHierarchy: showHierarchyFilters
	};

	// Update the filters whenever any of these values change
	$: {
		filters = {
			tenantId,
			nsmId,
			rsmId,
			asmId,
			stlId,
			distId,
			dseId,
			startDate,
			endDate,
			statuses: selectedStatuses,
			includeHierarchy: showHierarchyFilters
		};
	}

	// Fetch users for a given role under optional manager
	async function listUsers(tenant, role, reportsTo = null) {
		try {
			const fd = { tenantId: tenant, role };
			if (reportsTo) fd.reportsTo = reportsTo;
			const users = await fetchUsers(fd);
			const opts = users.map((u) => ({ value: u._id, label: u.username }));
			if (role === 'NSM') NSMList.set(opts);
			if (role === 'RSM') RSMList.set(opts);
			if (role === 'ASM') ASMList.set(opts);
			if (role === 'STL') STLList.set(opts);
			if (role === 'DIST') DISTList.set(opts);
			if (role === 'DSE') DSEList.set(opts);
		} catch (e) {
			addToast({ type: 'error', message: e.message });
			console.error(e);
		}
	}

	onMount(async () => {
		currentUser = get(userStore);
		currentUserLevel = hierarchyList.indexOf(currentUser.role);

		// 1) Load tenants (only ADMIN sees all; others see only their own)
		try {
			if (currentUser.role === 'ADMIN') {
				const tenants = await fetchTenants();
				tenantsList.set(tenants.map((t) => ({ value: t._id, label: t.name })));
			} else if (currentUser.tenantId) {
				tenantsList.set([
					{ value: currentUser.tenantId, label: currentUser.tenantName || 'Your Tenant' }
				]);
			}
		} catch (e) {
			addToast({ type: 'error', message: 'Failed to load tenants' });
			console.error(e);
		}

		// 2) Seed filters
		tenantId = currentUser.tenantId || '';
		startDate = formatDate(lastMonth);
		endDate = formatDate(today);

		// give them their own ID in the filter
		const role = currentUser.role;
		if (role === 'NSM') nsmId = currentUser._id;
		if (role === 'RSM') rsmId = currentUser._id;
		if (role === 'ASM') asmId = currentUser._id;
		if (role === 'STL') stlId = currentUser._id;
		if (role === 'DIST') distId = currentUser._id;

		// 3) Initial cascade: always fetch next level down from tenant
		if (tenantId && currentUserLevel <= 1 ) {
			await listUsers(tenantId, 'NSM');
		}

		isLoading = false;
	});

	// Cascades (only run when you have permission to change that level)
	$: if (tenantId && currentUserLevel <= 0 ) {
		nsmId = '';
		rsmId = '';
		asmId = '';
		stlId = '';
		distId = '';
		listUsers(tenantId, 'NSM');
	}

	$: if (nsmId && currentUserLevel <= 1 ) {
		rsmId = '';
		asmId = '';
		stlId = '';
		distId = '';
		listUsers(tenantId, 'RSM', nsmId);
	}

	$: if (rsmId && currentUserLevel <= 2 ) {
		asmId = '';
		stlId = '';
		distId = '';
		listUsers(tenantId, 'ASM', rsmId);
	}

	$: if (asmId && currentUserLevel <= 3 ) {
		stlId = '';
		distId = '';
		listUsers(tenantId, 'STL', asmId);
	}

	$: if (stlId && currentUserLevel <= 4 ) {
		distId = '';
		listUsers(tenantId, 'DIST', stlId);
	}

	$: if (distId && currentUserLevel <= 5 ) {
		listUsers(tenantId, 'DSE', distId);
	}

	// Status filter handlers
	function toggleStatus(status) {
		if (selectedStatuses.includes(status)) {
			selectedStatuses = selectedStatuses.filter((s) => s !== status);
		} else {
			selectedStatuses = [...selectedStatuses, status];
		}
	}

	// Expose to parent
	export function getFilters() {
		return filters;
	}

	// UI actions
	function toggleFilters() {
		isFilterExpanded = !isFilterExpanded;
	}

	function resetFilters() {
		tenantId = currentUser.tenantId || '';
		startDate = formatDate(lastMonth);
		endDate = formatDate(today);
		nsmId = '';
		rsmId = '';
		asmId = '';
		stlId = '';
		distId = '';
		selectedStatuses = [];

		const role = currentUser.role;
		if (role === 'NSM') nsmId = currentUser._id;
		if (role === 'RSM') rsmId = currentUser._id;
		if (role === 'ASM') asmId = currentUser._id;
		if (role === 'STL') stlId = currentUser._id;
		if (role === 'DIST') distId = currentUser._id;

		// re-trigger first cascade if allowed
		if (tenantId && currentUserLevel <= 0 ) {
			listUsers(tenantId, 'NSM');
		}
		dispatch('reset');
	}

	function handleTabChange(tab) {
		activeTab = tab;
	}

	// Toggle hierarchy filtering
	function toggleHierarchyFilters() {
		showHierarchyFilters = !showHierarchyFilters;

		// Reset hierarchy filters if disabled
		if (!showHierarchyFilters) {
			nsmId = '';
			rsmId = '';
			asmId = '';
			stlId = '';
			distId = '';
			dseId = '';
		} else {
			// Restore user's own ID in filter based on role
			const role = currentUser?.role;
			if (role === 'NSM') nsmId = currentUser._id;
			if (role === 'RSM') rsmId = currentUser._id;
			if (role === 'ASM') asmId = currentUser._id;
			if (role === 'STL') stlId = currentUser._id;
			if (role === 'DIST') distId = currentUser._id;

			// Re-trigger cascade if needed
			if (tenantId && currentUserLevel <= 1) {
				// Use setTimeout to ensure state is updated before cascade triggers
				setTimeout(() => {
					listUsers(tenantId, 'NSM');
				}, 50);
			}
		}

		// Force update of filters
		filters = { ...filters, includeHierarchy: showHierarchyFilters };
	}
</script>

<div class="w-full rounded-lg border border-gray-200 bg-white shadow-lg">
	<!-- Filter Header -->
	<div
		class="flex cursor-pointer items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 p-4 transition-all duration-300 hover:from-blue-100 hover:to-indigo-100"
		on:click={toggleFilters}
	>
		<div class="flex items-center space-x-3">
			<div class="rounded-full bg-blue-600 p-2 text-white">
				<SlidersHorizontal size={18} />
			</div>
			<h3 class="text-lg font-medium text-gray-800">Advanced Filters</h3>
			{#if isLoading}
				<div
					class="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"
				></div>
			{/if}
		</div>
		<button
			class="flex items-center text-blue-600 transition-colors duration-300 hover:text-blue-800"
		>
			<span class="mr-1 text-sm font-medium"
				>{isFilterExpanded ? 'Hide Filters' : 'Show Filters'}</span
			>
			<ChevronDown
				size={18}
				class={`transition-transform duration-300 ${isFilterExpanded ? 'rotate-180 transform' : ''}`}
			/>
		</button>
	</div>

	{#if isFilterExpanded}
		<div transition:slide={{ duration: 300 }} class="border-t border-gray-200 p-5">
			<!-- Filter Tabs -->
			<div class="mb-5 flex border-b border-gray-200">
				<button
					class={`flex items-center space-x-2 px-4 py-2 text-sm font-medium transition-colors duration-200 ${activeTab === 'general' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
					on:click={() => handleTabChange('general')}
				>
					<CalendarRange size={16} />
					<span>General</span>
				</button>
				<button
					class={`flex items-center space-x-2 px-4 py-2 text-sm font-medium transition-colors duration-200 ${activeTab === 'hierarchy' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
					on:click={() => handleTabChange('hierarchy')}
				>
					<Layers size={16} />
					<span>Hierarchy</span>
				</button>
				<button
					class={`flex items-center space-x-2 px-4 py-2 text-sm font-medium transition-colors duration-200 ${activeTab === 'status' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
					on:click={() => handleTabChange('status')}
				>
					<Settings size={16} />
					<span>Status</span>
				</button>
			</div>

			<!-- General Filters Tab -->
			{#if activeTab === 'general'}
				<div transition:fade={{ duration: 200 }}>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<!-- Tenant Filter -->
						{#if currentUserLevel === 0 || currentUserLevel === -1}
							<div class="filter-item">
								<SearchableSelectField
									options={$tenantsList}
									bind:value={tenantId}
									placeholder="Select Tenant"
									label="Tenant"
									id="tenant-filter"
									className="w-full"
									required={false}
									disabled={isLoading || currentUser?.tenantId}
								>
									<div slot="icon" class="text-blue-500">
										<Building size={16} />
									</div>
								</SearchableSelectField>
							</div>
						{/if}

						<!-- Date Range Filter -->
						<div class="filter-item">
							<div class="w-full">
								<label for="date-range" class="mb-1 block text-sm font-medium text-gray-700"
									>Requested Date Range</label
								>
								<div class="flex items-center space-x-2">
									<div class="relative w-full">
										<div
											class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
										>
											<Calendar size={16} class="text-blue-500" />
										</div>
										<input
											type="date"
											id="start-date"
											bind:value={startDate}
											class="w-full rounded-md border border-gray-300 py-2 pr-3 pl-10 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
										/>
									</div>
									<span class="text-gray-500">to</span>
									<div class="relative w-full">
										<div
											class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
										>
											<Calendar size={16} class="text-blue-500" />
										</div>
										<input
											type="date"
											id="end-date"
											bind:value={endDate}
											class="w-full rounded-md border border-gray-300 py-2 pr-3 pl-10 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
										/>
									</div>
								</div>
							</div>
						</div>

						<!-- Hierarchy Toggle -->
						<div class="filter-item md:col-span-2">
							<div class="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
								<div class="flex items-center space-x-2">
									<Layers size={18} class="text-blue-600" />
									<span class="text-sm font-medium text-gray-700">Include Hierarchy Filters</span>
								</div>
								<button
									class="relative {showHierarchyFilters
										? 'bg-blue-600'
										: 'bg-gray-200'} inline-flex h-8 w-16 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
									aria-pressed={showHierarchyFilters}
									aria-labelledby="hierarchy-toggle-label"
									on:click={toggleHierarchyFilters}
								>
									<span class="sr-only">Include hierarchy</span>
									<span
										aria-hidden="true"
										class="pointer-events-none inline-block h-7 w-7 translate-x-0 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
										class:translate-x-8={showHierarchyFilters}
									></span>
								</button>
							</div>
						</div>
					</div>
				</div>
			{/if}

			<!-- Hierarchy Filters Tab -->
			{#if activeTab === 'hierarchy'}
				<div transition:fade={{ duration: 200 }}>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
						<!-- NSM Filter -->
						{#if currentUserLevel <= 0}
							<div class="filter-item">
								<SearchableSelectField
									options={$NSMList}
									bind:value={nsmId}
									placeholder="Select NSM"
									label={hierarchyLabels.NSM}
									id="nsm-filter"
									className="w-full"
									required={false}
									disabled={isLoading || !tenantId || currentUser?.role === 'NSM'}
								>
									<div slot="icon" class="text-blue-500">
										<Users size={16} />
									</div>
								</SearchableSelectField>
							</div>
						{/if}

						<!-- RSM Filter -->
						{#if currentUserLevel <= 1}
							<div class="filter-item">
								<SearchableSelectField
									options={$RSMList}
									bind:value={rsmId}
									placeholder="Select RSM"
									label={hierarchyLabels.RSM}
									id="rsm-filter"
									className="w-full"
									required={false}
									disabled={isLoading ||
										(!nsmId && currentUser?.role !== 'NSM') ||
										currentUser?.role === 'RSM'}
								>
									<div slot="icon" class="text-blue-500">
										<Users size={16} />
									</div>
								</SearchableSelectField>
							</div>
						{/if}

						<!-- ASM Filter -->
						{#if currentUserLevel <= 2}
							<div class="filter-item">
								<SearchableSelectField
									options={$ASMList}
									bind:value={asmId}
									placeholder="Select ASM"
									label={hierarchyLabels.ASM}
									id="asm-filter"
									className="w-full"
									required={false}
									disabled={isLoading ||
										(!rsmId && currentUser?.role !== 'RSM') ||
										currentUser?.role === 'ASM'}
								>
									<div slot="icon" class="text-blue-500">
										<Users size={16} />
									</div>
								</SearchableSelectField>
							</div>
						{/if}

						<!-- STL Filter -->
						{#if currentUserLevel <= 3}
							<div class="filter-item">
								<SearchableSelectField
									options={$STLList}
									bind:value={stlId}
									placeholder="Select STL"
									label={hierarchyLabels.STL}
									id="stl-filter"
									className="w-full"
									required={false}
									disabled={isLoading ||
										(!asmId && currentUser?.role !== 'ASM') ||
										currentUser?.role === 'STL'}
								>
									<div slot="icon" class="text-blue-500">
										<Users size={16} />
									</div>
								</SearchableSelectField>
							</div>
						{/if}

						<!-- DIST Filter -->
						{#if currentUserLevel <= 4}
							<div class="filter-item">
								<SearchableSelectField
									options={$DISTList}
									bind:value={distId}
									placeholder="Select Distributor"
									label={hierarchyLabels.DIST}
									id="dist-filter"
									className="w-full"
									required={false}
									disabled={isLoading ||
										(!stlId && currentUser?.role !== 'STL') ||
										currentUser?.role === 'DIST'}
								>
									<div slot="icon" class="text-blue-500">
										<Users size={16} />
									</div>
								</SearchableSelectField>
							</div>
						{/if}

						<!-- DSE Filter -->
						{#if currentUserLevel <= 5}
							<div class="filter-item">
								<SearchableSelectField
									options={$DSEList}
									bind:value={dseId}
									placeholder="Select DSE"
									label={hierarchyLabels.DSE}
									id="dse-filter"
									className="w-full"
									required={false}
									disabled={isLoading ||
										(!distId && currentUser?.role !== 'DIST') ||
										currentUser?.role === 'DSE'}
								>
									<div slot="icon" class="text-blue-500">
										<Users size={16} />
									</div>
								</SearchableSelectField>
							</div>
						{/if}
					</div>
				</div>
			{/if}

			<!-- Status Filters Tab -->
			{#if activeTab === 'status'}
				<div transition:fade={{ duration: 200 }}>
					<div class="mb-3">
						<label class="mb-2 block text-sm font-medium text-gray-700">Status</label>
						<div class="grid grid-cols-2 gap-3 md:grid-cols-4">
							{#each statusOptions as status}
								<button
									class={`flex items-center justify-center space-x-2 rounded-lg border-2 px-4 py-3 transition-all duration-200 ${
										selectedStatuses.includes(status.value)
											? `bg-${status.color.split('-')[1]}-50 border-${status.color.split('-')[1]}-500`
											: 'border-gray-200 bg-white hover:bg-gray-50'
									}`}
									on:click={() => toggleStatus(status.value)}
								>
									<svelte:component
										this={status.icon}
										size={18}
										class={selectedStatuses.includes(status.value) ? status.color : 'text-gray-400'}
									/>
									<span
										class={selectedStatuses.includes(status.value) ? status.color : 'text-gray-600'}
									>
										{status.label}
									</span>
								</button>
							{/each}
						</div>
					</div>
				</div>
			{/if}

			<!-- Filter Actions -->
			<div class="mt-6 flex justify-end space-x-3">
				<button
					on:click={resetFilters}
					class="flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
				>
					<X size={16} class="mr-1" />
					Reset
				</button>
				<button
					on:click={() => {
						// Apply filter logic here
						const filterData = getFilters();
						// This would trigger whatever parent component's method to apply filters
						dispatch('filterChange', filterData);
					}}
					class="flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
				>
					<Filter size={16} class="mr-1" />
					Apply Filters
				</button>
			</div>
		</div>
	{/if}
</div>

<style>
	/* Custom styles */
	.filter-item {
		transition: all 0.2s ease;
	}

	/* Add pulse animation when loading new data */
	@keyframes pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.5;
		}
	}

	.filter-loading {
		animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
	}
</style>
