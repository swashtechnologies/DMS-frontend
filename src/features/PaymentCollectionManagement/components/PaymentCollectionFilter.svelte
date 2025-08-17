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
		CreditCard,
		Layers,
		Banknote,
		
	} from 'lucide-svelte';
	import { slide } from 'svelte/transition';
	import fetchUsers from '../../UserManagement/services/fetchUsers';
	import fetchTenants from '../../TenantManagement/services/fetchTenants';
	import SearchableSelectField from '$lib/components/Form/SearchableSelectField.svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import { createEventDispatcher } from 'svelte';

	// Hierarchy definition
	const hierarchyList = ['ADMIN', 'NSM', 'RSM', 'ASM', 'STL'];
	const hierarchyLabels = {
		ADMIN: 'Admin',
		NSM: 'National Sales Manager',
		RSM: 'Regional Sales Manager',
		ASM: 'Area Sales Manager',
		STL: 'Sales Team Leader'
	};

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
	let startDate = formatDate(lastMonth);
	let endDate = formatDate(today);

	// New filter variables
	let paymentMode = '';
	let includeHierarchy = true;
	let bankName = '';

	// Option lists
	const tenantsList = writable([]);
	const NSMList = writable([]);
	const RSMList = writable([]);
	const ASMList = writable([]);
	const STLList = writable([]);

	// Payment mode options
	const paymentModes = [
		{ value: '', label: 'All Payment Modes' },
		{ value: 'CASH', label: 'Cash' },
		{ value: 'CHEQUE', label: 'Cheque' }
	];

	let currentUser;
	let currentUserLevel = 0;
	let isLoading = true;
	let isFilterExpanded = false;

	// Create a derived store for all filters
	$: filters = {
		tenantId,
		nsmId,
		rsmId,
		asmId,
		stlId,
		startDate,
		endDate,
		paymentMode,
		includeHierarchy,
		bankName
	};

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
		} catch (e) {
			addToast({ type: 'error', message: e.message });
			console.error(e);
		}
	}

	// No need for fetchBanknotes function since we're using a simple input field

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

		// 3) Initial cascade: always fetch next level down from tenant
		if (tenantId && currentUserLevel <= 1) {
			await listUsers(tenantId, 'NSM');
		}

		// No need to fetch Banknotes since we're using a simple input field

		isLoading = false;
	});

	// Cascades (only run when you have permission to change that level)
	$: if (tenantId && currentUserLevel <= 0) {
		nsmId = '';
		rsmId = '';
		asmId = '';
		stlId = '';
		listUsers(tenantId, 'NSM');
	}

	$: if (nsmId && currentUserLevel <= 1) {
		rsmId = '';
		asmId = '';
		stlId = '';

		listUsers(tenantId, 'RSM', nsmId);
	}

	$: if (rsmId && currentUserLevel <= 2) {
		asmId = '';
		stlId = '';
		listUsers(tenantId, 'ASM', rsmId);
	}

	$: if (asmId && currentUserLevel <= 3) {
		stlId = '';
		listUsers(tenantId, 'STL', asmId);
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
		paymentMode = '';
		includeHierarchy = true;
		bankName = '';

		const role = currentUser.role;
		if (role === 'NSM') nsmId = currentUser._id;
		if (role === 'RSM') rsmId = currentUser._id;
		if (role === 'ASM') asmId = currentUser._id;
		if (role === 'STL') stlId = currentUser._id;

		// re-trigger first cascade if allowed
		if (tenantId && currentUserLevel <= 0) {
			listUsers(tenantId, 'NSM');
		}
		dispatch('reset');
	}
</script>

<div class="w-full rounded-lg border border-gray-200 bg-white shadow-sm">
	<div class="flex cursor-pointer items-center justify-between p-4" on:click={toggleFilters}>
		<div class="flex items-center space-x-2">
			<Filter size={18} class="text-blue-600" />
			<h3 class="text-lg font-medium text-gray-800">Filters</h3>
			{#if isLoading}
				<div
					class="ml-2 h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"
				></div>
			{/if}
		</div>
		<button class="flex items-center text-blue-600 hover:text-blue-800">
			<span class="mr-1 text-sm">{isFilterExpanded ? 'Hide' : 'Show'}</span>
			<ChevronDown size={16} class={isFilterExpanded ? 'rotate-180 transform' : ''} />
		</button>
	</div>

	{#if isFilterExpanded}
		<div transition:slide={{ duration: 300 }} class="border-t border-gray-200 bg-gray-50 p-4">
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2">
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

				<!-- Date Range Filter -->
				<div class="filter-item md:col-span-2 lg:col-span-1">
					<div class="w-full">
						<label for="date-range" class="mb-1 block text-sm font-medium text-gray-700"
							>Date Range</label
						>
						<div class="flex items-center space-x-2">
							<div class="relative w-full">
								<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
									<Calendar size={16} class="text-gray-500" />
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
								<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
									<Calendar size={16} class="text-gray-500" />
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

				<!-- NEW FILTER: Payment Mode Filter -->
				<div class="filter-item">
					<div class="w-full">
						<label for="payment-mode" class="mb-1 block text-sm font-medium text-gray-700"
							>Payment Mode</label
						>
						<div class="relative">
							<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
								<CreditCard size={16} class="text-gray-500" />
							</div>
							<select
								id="payment-mode"
								bind:value={paymentMode}
								class="w-full rounded-md border border-gray-300 py-2 pr-3 pl-10 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
							>
								{#each paymentModes as mode}
									<option value={mode.value}>{mode.label}</option>
								{/each}
							</select>
						</div>
					</div>
				</div>

				<!-- NEW FILTER: Include Hierarchy Filter -->
				<div class="filter-item">
					<div class="w-full">
						<label for="include-hierarchy" class="mb-1 block text-sm font-medium text-gray-700"
							>Include Hierarchy</label
						>
						<div class="relative mt-2 flex items-center space-x-4">
							<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
								<Layers size={16} class="text-gray-500" />
							</div>
							<div class="flex items-center pl-10">
								<input
									type="radio"
									id="include-hierarchy-yes"
									bind:group={includeHierarchy}
									value={true}
									class="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
								/>
								<label for="include-hierarchy-yes" class="ml-2 text-sm text-gray-700"
									>All team members</label
								>
							</div>
							<div class="flex items-center">
								<input
									type="radio"
									id="include-hierarchy-no"
									bind:group={includeHierarchy}
									value={false}
									class="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
								/>
								<label for="include-hierarchy-no" class="ml-2 text-sm text-gray-700"
									>Selected user only</label
								>
							</div>
						</div>
					</div>
				</div>

				<!-- NEW FILTER:  Filter -->
				<div class="filter-item">
					<div class="w-full">
						<label for="account-Bankname" class="mb-1 block text-sm font-medium text-gray-700"
							>Bank Name</label
						>
						<div class="relative">
							<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
								<Banknote size={16} class="text-gray-500" />
							</div>
							<input
								type="text"
								id="account-Bankname"
								bind:value={bankName}
								placeholder="Search by Bank name"
								class="w-full rounded-md border border-gray-300 py-2 pr-3 pl-10 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
								disabled={isLoading}
							/>
						</div>
					</div>
				</div>
			</div>

			<!-- Filter Actions -->
			<div class="mt-6 flex justify-end space-x-3">
				<button
					on:click={resetFilters}
					class="flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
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
					class="flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
				>
					<Filter size={16} class="mr-1" />
					Apply Filters
				</button>
			</div>
		</div>
	{/if}
</div>

<style>
	/* Custom styles can be added here if needed beyond Tailwind */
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
