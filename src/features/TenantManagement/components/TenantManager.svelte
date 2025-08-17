<script>
	import { onMount } from 'svelte';
	import { fade, fly, slide } from 'svelte/transition';
	import createAssetUrl from '$lib/createAssetUrl';
	import {
		tenants,
		isTenantsLoading,
		isCreateTenantModalOpen,
		isUpdateTenantModalOpen,
		isDeleteTenantModalOpen,
		selectedTenant,
		setSelectedTenant
	} from '../viewmodels/TenantManagerViewModel';

	import {
		openCreateTenantModal,
		closeCreateTenantModal,
		openUpdateTenantModal,
		closeUpdateTenantModal,
		openDeleteTenantModal,
		closeDeleteTenantModal
	} from '../viewmodels/TenantManagerViewModel';
	import { listTenants, reset } from '../viewmodels/TenantManagerViewModel';

	import CreateTenantForm from './CreateTenantForm.svelte';
	import DeleteTenantContent from './DeleteTenantContent.svelte';
	import UpdateTenantForm from './UpdateTenantForm.svelte';
	import Modal from '$lib/components/Modal.svelte';

	// Import Lucide icons
	import {
		PlusCircle,
		Building2,
		Loader2,
		PencilLine,
		Trash2,
		RefreshCw,
		CheckCircle,
		XCircle,
		AlertCircle,
		Search
	} from 'lucide-svelte';

	// For filtering
	let searchTerm = '';
	let statusFilter = 'ALL';

	$: filteredTenants = $tenants ? filterTenants($tenants, searchTerm, statusFilter) : [];

	function filterTenants(tenantsList, search, status) {
		return tenantsList.filter((tenant) => {
			const matchesSearch = tenant.name.toLowerCase().includes(search.toLowerCase());
			const matchesStatus = status === 'ALL' || tenant.status.toUpperCase() === status;
			return matchesSearch && matchesStatus;
		});
	}

	function handleRefresh() {
		listTenants();
	}

	onMount(async () => {
		await listTenants();
	});
</script>

<div class="container mx-auto max-w-6xl p-6">
	<div class="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
		<div class="mb-4 flex items-center md:mb-0">
			<Building2 size={32} class="mr-3 text-blue-600" />
			<h1 class="text-3xl font-bold text-gray-800">Tenant Management</h1>
		</div>
		<button
			on:click={openCreateTenantModal}
			class="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
		>
			<PlusCircle size={20} class="mr-2" />
			Create Tenant
		</button>
	</div>

	{#if $isTenantsLoading}
		<div class="flex h-64 items-center justify-center">
			<Loader2 size={48} class="animate-spin text-blue-600" />
		</div>
	{:else if !$tenants || $tenants.length === 0}
		<div
			transition:fade
			class="rounded-lg border border-gray-200 bg-white p-8 text-center shadow-md"
		>
			<Building2 size={64} class="mx-auto mb-4 text-gray-400" />
			<h3 class="mb-2 text-lg font-medium text-gray-900">No Tenants Found</h3>
			<p class="mb-6 text-gray-500">Get started by creating your first tenant.</p>
			<button
				on:click={openCreateTenantModal}
				class="inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 focus:outline-none"
			>
				<PlusCircle size={20} class="mr-2" />
				Create Tenant
			</button>
		</div>
	{:else}
		<div class="mb-6 flex flex-col space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
			<!-- Search -->
			<div class="relative flex-1">
				<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
					<Search size={18} class="text-gray-400" />
				</div>
				<input
					type="text"
					bind:value={searchTerm}
					placeholder="Search tenants..."
					class="w-full rounded-lg border border-gray-300 bg-gray-50 px-10 py-2.5 text-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
				/>
			</div>

			<!-- Status Filter -->
			<div class="sm:w-48">
				<select
					bind:value={statusFilter}
					class="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
				>
					<option value="ALL">All Statuses</option>
					<option value="ACTIVE">Active</option>
					<option value="INACTIVE">Inactive</option>
				</select>
			</div>

			<!-- Refresh Button -->
			<button
				on:click={handleRefresh}
				class="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:ring-2 focus:ring-gray-200 focus:outline-none"
			>
				<RefreshCw size={18} class="mr-2" />
				Refresh
			</button>
		</div>

		<div
			transition:fade
			class="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md"
		>
			<table class="w-full border-collapse">
				<thead>
					<tr class="border-b border-gray-200 bg-gray-50">
						<th
							class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
						>
							Name
						</th>
						<th
							class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
						>
							Status
						</th>
						<th
							class="px-6 py-3 text-right text-xs font-medium tracking-wider text-gray-500 uppercase"
						>
							Actions
						</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-gray-200">
					{#each filteredTenants as tenant (tenant._id)}
						<tr transition:slide class="hover:bg-gray-50">
							<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-900">
								<div class="flex items-center">
									{#if tenant.logo}
										<div class="mr-3 h-10 w-10 flex-shrink-0">
											<img
												src={createAssetUrl(tenant.logo)}
												alt="{tenant.name} logo"
												class="h-10 w-10 rounded object-cover"
											/>
										</div>
									{:else}
										<Building2 size={20} class="mr-3 text-gray-400" />
									{/if}
									{tenant.name}
								</div>
							</td>
							<td class="px-6 py-4 text-sm whitespace-nowrap">
								<span
									class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium
									{tenant.status.toUpperCase() === 'ACTIVE'
										? 'bg-green-100 text-green-800'
										: tenant.status.toUpperCase() === 'INACTIVE'
											? 'bg-gray-100 text-gray-800'
											: 'bg-yellow-100 text-yellow-800'}"
								>
									{#if tenant.status.toUpperCase() === 'ACTIVE'}
										<CheckCircle size={14} class="mr-1" />
									{:else if tenant.status.toUpperCase() === 'INACTIVE'}
										<XCircle size={14} class="mr-1" />
									{:else}
										<AlertCircle size={14} class="mr-1" />
									{/if}
									{tenant.status}
								</span>
							</td>
							<td class="px-6 py-4 text-right text-sm font-medium whitespace-nowrap">
								<!-- Edit Button -->
								<button
									on:click={() => {
										setSelectedTenant(tenant);
										openUpdateTenantModal();
									}}
									class="mr-2 inline-flex items-center rounded-md bg-amber-50 px-3 py-1.5 text-amber-700 transition-colors hover:bg-amber-100 focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 focus:outline-none"
								>
									<PencilLine size={16} class="mr-1.5" />
									Edit
								</button>

								<!-- Delete Button -->
								<button
									on:click={() => {
										setSelectedTenant(tenant);
										openDeleteTenantModal();
									}}
									class="inline-flex items-center rounded-md bg-red-50 px-3 py-1.5 text-red-700 transition-colors hover:bg-red-100 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:outline-none"
								>
									<Trash2 size={16} class="mr-1.5" />
									Delete
								</button>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="3" class="px-6 py-8 text-center text-gray-500">
								No tenants match your search criteria
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>

<Modal title="Create Tenant" isOpen={$isCreateTenantModalOpen} on:close={closeCreateTenantModal}>
	<CreateTenantForm bind:tenant={$selectedTenant} />
</Modal>

<Modal title="Update Tenant" isOpen={$isUpdateTenantModalOpen} on:close={closeUpdateTenantModal}>
	<UpdateTenantForm bind:tenant={$selectedTenant} />
</Modal>

<Modal isOpen={$isDeleteTenantModalOpen} on:close={closeDeleteTenantModal}>
	<DeleteTenantContent bind:tenant={$selectedTenant} />
</Modal>
