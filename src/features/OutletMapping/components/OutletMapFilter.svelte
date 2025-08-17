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
		Users,
		MapPin
	} from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { writable, get } from 'svelte/store';

	import fetchUsers from '../../UserManagement/services/fetchUsers';
	import fetchTenants from '../../TenantManagement/services/fetchTenants';
	import SearchableSelectField from '$lib/components/Form/SearchableSelectField.svelte';
	import addToast from '$lib/components/Toast.svelte';

	// Date helpers
	const today = new Date();
	const lastMonth = new Date(today);
	lastMonth.setMonth(today.getMonth() - 1);
	const formatDate = (d) => d.toISOString().split('T')[0];

	// Filter state
	let search = '';
	let isFilterExpanded = false;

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
	const hierarchyList = ['ADMIN', 'NSM', 'RSM', 'ASM', 'STL', 'DIST', 'DSE'];
	const hierarchyLabels = {
		ADMIN: 'Admin',
		NSM: 'NSM',
		RSM: 'RSM',
		ASM: 'ASM',
		STL: 'STL',
		DIST: 'DIST',
		DSE: 'DSE'
	};

	// Create a derived store for all filters
	$: filters = {
		search,
		tenantId,
		nsmId,
		rsmId,
		asmId,
		stlId,
		distId,
		dseId,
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
			if (role === 'DSE') DSEList.set(opts);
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
		isOffRoute = false;

		tenantId = currentUser.tenantId || '';
		startDate = formatDate(lastMonth);
		endDate = formatDate(today);

		// Reset hierarchy filters
		nsmId = '';
		rsmId = '';
		asmId = '';
		stlId = '';
		distId = '';
		dseId = '';

		// Apply user role-based filter
		const role = currentUser.role;
		if (role === 'NSM') nsmId = currentUser._id;
		if (role === 'RSM') rsmId = currentUser._id;
		if (role === 'ASM') asmId = currentUser._id;
		if (role === 'STL') stlId = currentUser._id;
		if (role === 'DIST') distId = currentUser._id;
		if (role === 'DSE') dseId = currentUser._id;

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
		if (role === 'DSE') dseId = currentUser._id;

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
		dseId = '';
		listUsers(tenantId, 'NSM');
	}

	$: if (nsmId && currentUserLevel <= 1) {
		rsmId = '';
		asmId = '';
		stlId = '';
		distId = '';
		dseId = '';
		listUsers(tenantId, 'RSM', nsmId);
	}

	$: if (rsmId && currentUserLevel <= 2) {
		asmId = '';
		stlId = '';
		distId = '';
		dseId = '';
		listUsers(tenantId, 'ASM', rsmId);
	}

	$: if (asmId && currentUserLevel <= 3) {
		stlId = '';
		distId = '';
		dseId = '';
		listUsers(tenantId, 'STL', asmId);
	}

	$: if (stlId && currentUserLevel <= 4) {
		distId = '';
		dseId = '';
		listUsers(tenantId, 'DIST', stlId);
	}

	$: if (distId && currentUserLevel <= 5) {
		dseId = '';
		listUsers(tenantId, 'DSE', distId);
	}

	// Expose to parent
	export function getFilters() {
		return filters;
	}
</script>

<div class="overflow-hidden rounded-lg bg-white shadow-md">
	<!-- Compact Top Bar -->
	<div class="flex items-center justify-between border-b border-gray-100 p-2">
		<!-- Logo/Icon & Title -->
		<div class="flex items-center gap-2">
			<div class="rounded-md bg-blue-50 p-1.5">
				<MapPin class="h-4 w-4 text-blue-600" />
			</div>
			<h3 class="text-sm font-medium text-gray-700">Outlet Map Filters</h3>
		</div>

		<!-- Action Buttons -->
		<div class="flex gap-1">
			<button
				class="flex items-center rounded-md p-1.5 text-xs text-gray-700 hover:bg-gray-100"
				on:click={resetFilter}
				title="Reset all filters"
			>
				<RefreshCcw class="h-3.5 w-3.5" />
			</button>
			<button
				class="flex items-center rounded-md bg-blue-50 p-1.5 text-xs text-blue-600 hover:bg-blue-100"
				on:click={applyFilter}
				title="Apply filters"
			>
				<Check class="h-3.5 w-3.5" />
			</button>
			<button
				class="flex items-center rounded-md p-1.5 text-xs text-gray-700 hover:bg-gray-100 {isFilterExpanded
					? 'bg-gray-100'
					: ''}"
				on:click={toggleAdvancedFilters}
				title="Toggle advanced filters"
			>
				<Filter class="h-3.5 w-3.5" />
				{#if isFilterExpanded}
					<ChevronUp class="h-3.5 w-3.5" />
				{:else}
					<ChevronDown class="h-3.5 w-3.5" />
				{/if}
			</button>
		</div>
	</div>

	<!-- Date Range Selector - Always Visible, Compact -->
	<div class="flex items-center border-t border-gray-100 bg-white px-2 py-1.5">
		<div class="flex w-full items-center gap-2 text-xs">
			<Calendar class="h-3.5 w-3.5 text-gray-500" />
			<input
				type="date"
				bind:value={startDate}
				class="flex-1 rounded-md border border-gray-300 px-2 py-1 text-xs"
			/>
			<span class="text-gray-400">to</span>
			<input
				type="date"
				bind:value={endDate}
				class="flex-1 rounded-md border border-gray-300 px-2 py-1 text-xs"
			/>
		</div>
	</div>

	<!-- Advanced Filters (collapsible) -->
	{#if isFilterExpanded}
		<div class="border-t border-gray-100 bg-white px-2 py-2 transition-all">
			<!-- Hierarchy Filters -->
			<div class="grid grid-cols-2 gap-x-2 gap-y-1.5">
				<!-- Tenant Filter -->
				{#if currentUserLevel === 0 || currentUserLevel === -1}
					<div class="col-span-2">
						<SearchableSelectField
							options={$tenantsList}
							bind:value={tenantId}
							placeholder="Select Tenant"
							label="Tenant"
							id="tenant-filter"
							className="text-xs"
							required={false}
							disabled={isLoading || currentUser?.tenantId}
						>
							<div slot="icon" class="text-gray-500">
								<Building size={12} />
							</div>
						</SearchableSelectField>
					</div>
				{/if}

				<!-- NSM Filter -->
				{#if currentUserLevel <= 0}
					<div>
						<SearchableSelectField
							options={$NSMList}
							bind:value={nsmId}
							placeholder="Select NSM"
							label={hierarchyLabels.NSM}
							id="nsm-filter"
							className="text-xs"
							required={false}
							disabled={isLoading || !tenantId || currentUser?.role === 'NSM'}
						>
							<div slot="icon" class="text-gray-500">
								<Users size={12} />
							</div>
						</SearchableSelectField>
					</div>
				{/if}

				<!-- RSM Filter -->
				{#if currentUserLevel <= 1}
					<div>
						<SearchableSelectField
							options={$RSMList}
							bind:value={rsmId}
							placeholder="Select RSM"
							label={hierarchyLabels.RSM}
							id="rsm-filter"
							className="text-xs"
							required={false}
							disabled={isLoading ||
								(!nsmId && currentUser?.role !== 'NSM') ||
								currentUser?.role === 'RSM'}
						>
							<div slot="icon" class="text-gray-500">
								<Users size={12} />
							</div>
						</SearchableSelectField>
					</div>
				{/if}

				<!-- ASM Filter -->
				{#if currentUserLevel <= 2}
					<div>
						<SearchableSelectField
							options={$ASMList}
							bind:value={asmId}
							placeholder="Select ASM"
							label={hierarchyLabels.ASM}
							id="asm-filter"
							className="text-xs"
							required={false}
							disabled={isLoading ||
								(!rsmId && currentUser?.role !== 'RSM') ||
								currentUser?.role === 'ASM'}
						>
							<div slot="icon" class="text-gray-500">
								<Users size={12} />
							</div>
						</SearchableSelectField>
					</div>
				{/if}

				<!-- STL Filter -->
				{#if currentUserLevel <= 3}
					<div>
						<SearchableSelectField
							options={$STLList}
							bind:value={stlId}
							placeholder="Select STL"
							label={hierarchyLabels.STL}
							id="stl-filter"
							className="text-xs"
							required={false}
							disabled={isLoading ||
								(!asmId && currentUser?.role !== 'ASM') ||
								currentUser?.role === 'STL'}
						>
							<div slot="icon" class="text-gray-500">
								<Users size={12} />
							</div>
						</SearchableSelectField>
					</div>
				{/if}

				<!-- DIST Filter -->
				{#if currentUserLevel <= 4}
					<div>
						<SearchableSelectField
							options={$DISTList}
							bind:value={distId}
							placeholder="Select Distributor"
							label={hierarchyLabels.DIST}
							id="dist-filter"
							className="text-xs"
							required={false}
							disabled={isLoading ||
								(!stlId && currentUser?.role !== 'STL') ||
								currentUser?.role === 'DIST'}
						>
							<div slot="icon" class="text-gray-500">
								<Users size={12} />
							</div>
						</SearchableSelectField>
					</div>
				{/if}

				<!-- DSE Filter -->
				{#if currentUserLevel <= 5}
					<div>
						<SearchableSelectField
							options={$DSEList}
							bind:value={dseId}
							placeholder="Select DSE"
							label={hierarchyLabels.DSE}
							id="dse-filter"
							className="text-xs"
							required={false}
							disabled={isLoading ||
								(!distId && currentUser?.role !== 'DIST') ||
								currentUser?.role === 'DSE'}
						>
							<div slot="icon" class="text-gray-500">
								<Users size={12} />
							</div>
						</SearchableSelectField>
					</div>
				{/if}
			</div>
		</div>
	{/if}

	<!-- Apply Button - Bottom Fixed -->
	<div class="border-t border-gray-100 bg-gray-50 p-2">
		<button
			class="w-full rounded-md bg-blue-500 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-600"
			on:click={applyFilter}
		>
			Apply Filters
		</button>
	</div>
</div>
