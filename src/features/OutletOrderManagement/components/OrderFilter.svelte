<script>
	import { createEventDispatcher } from 'svelte';
	import {
		Search,
		X,
		Check,
		RefreshCcw,
		Filter,
		ChevronDown,
		ChevronUp,
		Calendar,
		Building,
		Users
	} from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { writable, get } from 'svelte/store';

	import fetchUsers from '../../UserManagement/services/fetchUsers';
	import fetchTenants from '../../TenantManagement/services/fetchTenants';
	import SearchableSelectField from '$lib/components/Form/SearchableSelectField.svelte';
	import addToast from '$lib/components/Toast.svelte';

	// Status counts with initial values
	export let statusCounts = {
		PENDING: 0,
		REJECTED: 0,
		CANCELLED: 0,
		INVOICED: 0,
		PARTIALLY_INVOICED: 0
	};

	// Date helpers
	const today = new Date();
	const lastMonth = new Date(today);
	lastMonth.setMonth(today.getMonth() - 1);
	const formatDate = (d) => d.toISOString().split('T')[0];

	// Filter state
	let search = '';
	let status = 'PENDING';
	let isOffRoute = false;
	let sortBy = 'orderDate';
	let sortOrder = 'desc';
	let isFilterExpanded = false;

	// Individual filter variables
	let tenantId = '';
	let nsmId = '';
	let rsmId = '';
	let asmId = '';
	let stlId = '';
	let distId = '';
	let startDate = formatDate(lastMonth);
	let endDate = formatDate(today);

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

	// Hierarchy definition
	const hierarchyList = ['ADMIN', 'NSM', 'RSM', 'ASM', 'STL', 'DIST'];
	const hierarchyLabels = {
		ADMIN: 'Admin',
		NSM: 'National Sales Manager',
		RSM: 'Regional Sales Manager',
		ASM: 'Area Sales Manager',
		STL: 'Sales Team Leader',
		DIST: 'Distributor',
		
	};

	// Status options with colors
	const statusOptions = [
		{ value: 'PENDING', label: 'Pending', color: 'bg-yellow-500' },
		{ value: 'INVOICED', label: 'Invoiced', color: 'bg-emerald-700' },
		{ value: 'PARTIALLY_INVOICED', label: 'Partially Invoiced', color: 'bg-emerald-500' },
		{ value: 'REJECTED', label: 'Rejected', color: 'bg-red-500' },
		{ value: 'CANCELLED', label: 'Cancelled', color: 'bg-gray-500' }
	];

	// Sorting options
	const sortByOptions = [
		{ value: 'orderDate', label: 'Order Date' },
		{ value: 'totalAmount', label: 'Total Amount' }
	];

	const sortOrderOptions = [
		{ value: 'desc', label: 'Descending' },
		{ value: 'asc', label: 'Ascending' }
	];

	// Create a derived store for all filters
	$: filters = {
		search,
		status,
		isOffRoute,
		sortBy,
		sortOrder,
		tenantId,
		nsmId,
		rsmId,
		asmId,
		stlId,
		distId,
		startDate,
		endDate
	};

	// Event dispatcher
	const dispatch = createEventDispatcher();

	

	// Fetch users for a given role under optional manager
	async function listUsers(tenant, role, reportsTo = null) {
		if (!tenant) return;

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
		} catch (e) {
			addToast({ type: 'error', message: `Failed to load ${role} users: ${e.message}` });
			console.error('Error fetching users:', e);
		}
	}

	// Toggle advanced filters
	function toggleAdvancedFilters() {
		isFilterExpanded = !isFilterExpanded;
	}

	// Apply filters
	function applyFilter() {
		dispatch('filterChange', filters);
	}

	// Reset filters to default
	function resetFilter() {
		search = '';
		status = 'PENDING';
		isOffRoute = false;
		sortBy = 'orderDate';
		sortOrder = 'desc';

		tenantId = currentUser.tenantId || '';
		startDate = formatDate(lastMonth);
		endDate = formatDate(today);

		// Reset hierarchy filters
		nsmId = '';
		rsmId = '';
		asmId = '';
		stlId = '';
		distId = '';

		// Apply user role-based filter
		const role = currentUser.role;
		if (role === 'NSM') nsmId = currentUser._id;
		if (role === 'RSM') rsmId = currentUser._id;
		if (role === 'ASM') asmId = currentUser._id;
		if (role === 'STL') stlId = currentUser._id;
		if (role === 'DIST') distId = currentUser._id;

		// Re-trigger cascade if allowed
		if (tenantId && currentUserLevel <= 0) {
			listUsers(tenantId, 'NSM');
		}

		dispatch('reset');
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
			console.error('Error fetching tenants:', e);
		}

		// 2) Seed filters
		tenantId = currentUser.tenantId || '';
		startDate = formatDate(lastMonth);
		endDate = formatDate(today);

		// Give them their own ID in the filter
		const role = currentUser.role;
		if (role === 'NSM') nsmId = currentUser._id;
		if (role === 'RSM') rsmId = currentUser._id;
		if (role === 'ASM') asmId = currentUser._id;
		if (role === 'STL') stlId = currentUser._id;
		if (role === 'DIST') distId = currentUser._id;

		// 3) Initial cascade: always fetch next level down from tenant
		if (tenantId && currentUserLevel <= 1) {
			await listUsers(tenantId, 'NSM');
		}

		isLoading = false;
	});

	// Cascades (only run when you have permission to change that level)
	$: if (tenantId && currentUserLevel <= 0) {
		nsmId = '';
		rsmId = '';
		asmId = '';
		stlId = '';
		distId = '';
		listUsers(tenantId, 'NSM');
	}

	$: if (nsmId && currentUserLevel <= 1) {
		rsmId = '';
		asmId = '';
		stlId = '';
		distId = '';
		listUsers(tenantId, 'RSM', nsmId);
	}

	$: if (rsmId && currentUserLevel <= 2) {
		asmId = '';
		stlId = '';
		distId = '';
		listUsers(tenantId, 'ASM', rsmId);
	}

	$: if (asmId && currentUserLevel <= 3) {
		stlId = '';
		distId = '';
		listUsers(tenantId, 'STL', asmId);
	}

	$: if (stlId && currentUserLevel <= 4) {
		distId = '';
		listUsers(tenantId, 'DIST', stlId);
	}

	// Expose to parent
	export function getFilters() {
		return filters;
	}
</script>

<div class="rounded-xl bg-white p-6 shadow-lg">
	<!-- Primary Filters Row -->
	<div class="mb-6 flex flex-col items-center gap-4 md:flex-row">
		<!-- Search -->
		<div class="relative flex-grow">
			<div class="mb-1.5 ml-1 text-xs font-semibold text-gray-500">Search</div>
			<div class="relative">
				<input
					type="text"
					placeholder="Search by Outlet Name or Order ID"
					class="w-full rounded-lg border border-gray-300 py-2.5 pr-4 pl-10 text-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
					bind:value={search}
				/>
				<Search class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
			</div>
		</div>

		<!-- Action Buttons -->
		<div class="flex gap-3 self-end">
			<button
				class="flex items-center gap-1.5 rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 hover:shadow-sm"
				on:click={resetFilter}
				title="Reset all filters"
			>
				<RefreshCcw class="h-4 w-4" />
				<span class="hidden sm:inline">Reset</span>
			</button>
			<button
				class="flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600 hover:shadow-sm"
				on:click={applyFilter}
				title="Apply filters"
			>
				<Check class="h-4 w-4" />
				<span class="hidden sm:inline">Apply</span>
			</button>
			<button
				class="flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-gray-50 hover:shadow-sm"
				on:click={toggleAdvancedFilters}
				title="Toggle advanced filters"
			>
				<Filter class="h-4 w-4" />
				<span class="hidden sm:inline">Filters</span>
				{#if isFilterExpanded}
					<ChevronUp class="h-4 w-4" />
				{:else}
					<ChevronDown class="h-4 w-4" />
				{/if}
			</button>
		</div>
	</div>

	<!-- Status Filters -->
	<div class="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
		<h3 class="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
			<span class="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-blue-600">
				<Filter class="h-3 w-3" />
			</span>
			Status Filter
		</h3>
		<div class="flex flex-wrap gap-2">
			{#each statusOptions as statusOption}
				<button
					class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all {status ===
					statusOption.value
						? 'bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-500'
						: 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}"
					on:click={() => (status = status === statusOption.value ? '' : statusOption.value)}
				>
					<span class={`h-2.5 w-2.5 rounded-full ${statusOption.color}`}></span>
					{statusOption.label}
					<span class="ml-1 rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">
						{statusCounts[statusOption.value] || 0}
					</span>
				</button>
			{/each}
		</div>
	</div>

	<!-- Advanced Filters (collapsible) -->
	{#if isFilterExpanded}
		<div class="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-5 transition-all">
			<h3 class="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-700">
				<span
					class="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-blue-600"
				>
					<Filter class="h-3 w-3" />
				</span>
				Advanced Filters
			</h3>

			<div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
							<div slot="icon" class="text-gray-500">
								<Building size={16} />
							</div>
						</SearchableSelectField>
					</div>
				{/if}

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
							<div slot="icon" class="text-gray-500">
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
							<div slot="icon" class="text-gray-500">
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
							<div slot="icon" class="text-gray-500">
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
							<div slot="icon" class="text-gray-500">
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
							<div slot="icon" class="text-gray-500">
								<Users size={16} />
							</div>
						</SearchableSelectField>
					</div>
				{/if}

				<!-- Route Type Filter -->
				<div class="flex flex-col rounded-lg border border-gray-200 bg-white p-3">
					<label class="mb-1.5 text-sm font-medium text-gray-700">Route Type</label>
					<div class="flex h-10 items-center rounded-lg border border-gray-200 bg-gray-50 p-1">
						<button
							class="flex-1 rounded-md py-1.5 text-sm font-medium transition-all {isOffRoute ===
							null
								? 'bg-white text-blue-600 shadow-sm'
								: 'text-gray-600 hover:bg-gray-100'}"
							on:click={() => (isOffRoute = null)}
						>
							All
						</button>
						<button
							class="flex-1 rounded-md py-1.5 text-sm font-medium transition-all {isOffRoute ===
							false
								? 'bg-white text-blue-600 shadow-sm'
								: 'text-gray-600 hover:bg-gray-100'}"
							on:click={() => (isOffRoute = false)}
						>
							Scheduled
						</button>
						<button
							class="flex-1 rounded-md py-1.5 text-sm font-medium transition-all {isOffRoute ===
							true
								? 'bg-white text-blue-600 shadow-sm'
								: 'text-gray-600 hover:bg-gray-100'}"
							on:click={() => (isOffRoute = true)}
						>
							Off Route
						</button>
					</div>
				</div>

				<!-- Date Filters -->
				<div class="flex flex-col rounded-lg border border-gray-200 bg-white p-3">
					<label class="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
						<Calendar class="h-4 w-4 text-gray-500" />
						Start Date
					</label>
					<input
						type="date"
						bind:value={startDate}
						class="rounded-lg border border-gray-300 px-3 py-2.5 text-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
					/>
				</div>

				<div class="flex flex-col rounded-lg border border-gray-200 bg-white p-3">
					<label class="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
						<Calendar class="h-4 w-4 text-gray-500" />
						End Date
					</label>
					<input
						type="date"
						bind:value={endDate}
						class="rounded-lg border border-gray-300 px-3 py-2.5 text-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
					/>
				</div>

				<!-- Sort Options -->
				<div class="flex flex-col rounded-lg border border-gray-200 bg-white p-3">
					<label class="mb-1.5 text-sm font-medium text-gray-700">Sort Options</label>
					<div class="flex gap-2">
						<select
							bind:value={sortBy}
							class="flex-grow rounded-lg border border-gray-300 px-3 py-2.5 text-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
						>
							{#each sortByOptions as sortOption}
								<option value={sortOption.value}>{sortOption.label}</option>
							{/each}
						</select>
						<select
							bind:value={sortOrder}
							class="w-[90px] rounded-lg border border-gray-300 px-3 py-2.5 text-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
						>
							{#each sortOrderOptions as orderOption}
								<option value={orderOption.value}>{orderOption.label.slice(0, 3)}</option>
							{/each}
						</select>
					</div>
				</div>
			</div>
		</div>
	{/if}
</div>
