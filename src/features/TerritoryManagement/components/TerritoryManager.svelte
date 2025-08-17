<script>
	import { onMount } from 'svelte';
	import Modal from '$lib/components/Modal.svelte';
	import TerritoryForm from './TerritoryForm.svelte';
	import DeleteTerritoryContent from './DeleteTerritoryContent.svelte';
	import ExportTerritory from './ExportTerritory.svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import {
		Filter,
		Plus,
		Loader2,
		Map,
		PencilLine,
		Trash2,
		Search,
		RefreshCw,
		MapPin
	} from 'lucide-svelte';

	import {
		territoryFiltersForm,
		isTerritoriesLoading,
		tenantListForTerritory,
		fetchTenantsForTerritory,
		fetchFilteredTerritories,
		territories,
		handleFilterChange,
		setSelectedTerritory,
		selectedTerritory,
		territoryFilters,
		reset,
		territoryLevels,
		clearFilters,
		applyFilters
	} from '../viewmodels/TerritoryManagerViewModel';
	import { updateModalStatus, modalStatus } from '../viewmodels/TerritoryManagerViewModel';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import { fade, fly } from 'svelte/transition';
	import DeleteTenantContent from '../../TenantManagement/components/DeleteTenantContent.svelte';

	onMount(async () => {
		await fetchFilteredTerritories();
		if ($userStore.role == 'ADMIN') {
			await fetchTenantsForTerritory();
		}
	});
</script>

{#if !$modalStatus.create && !$modalStatus.update && !$modalStatus.delete}
	<div class="container mx-auto max-w-6xl p-6">
		<div class="mb-8 flex items-center justify-between">
			<div class="flex items-center space-x-3">
				<MapPin class="h-8 w-8 text-blue-600" />
				<h1 class="text-3xl font-bold text-gray-800">Territory Management</h1>
			</div>
			<button
				on:click={() => updateModalStatus('create', true)}
				class="inline-flex items-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-2.5 font-medium text-white shadow-md transition-all duration-300 hover:from-blue-700 hover:to-blue-800 hover:shadow-lg focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
			>
				<Plus class="mr-2 h-5 w-5" />
				Add Territory
			</button>
		</div>

		<!-- Filter section with clear and apply buttons -->
		<div
			class="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-5 shadow-sm transition-all hover:shadow-md"
		>
			<div class="mb-4 flex items-center">
				<Filter class="mr-2 h-5 w-5 text-blue-600" />
				<h3 class="text-lg font-semibold text-gray-900">Filter Territories</h3>
			</div>

			<div class="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
				<div class="relative">
					<label for="name-filter" class="mb-1 block text-sm font-medium text-gray-700">
						Territory Name
					</label>
					<div class="relative">
						<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
							<Search class="h-4 w-4 text-gray-400" />
						</div>
						<input
							id="name-filter"
							type="text"
							bind:value={$territoryFiltersForm.name}
							on:input={(event) => handleFilterChange('name', event.target.value)}
							placeholder="Search territories..."
							class="w-full rounded-lg border border-gray-300 py-2.5 pr-4 pl-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
						/>
					</div>
				</div>
				{#if $userStore.role == 'ADMIN'}
					<div>
						<label for="level-filter" class="mb-1 block text-sm font-medium text-gray-700">
							Tenant
						</label>
						<select
							id="level-filter"
							on:change={(event) => handleFilterChange('tenantId', event.target.value)}
							bind:value={$territoryFiltersForm.tenantId}
							class="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
						>
							<option disabled="true" value="">All Tenants</option>
							{#each $tenantListForTerritory as tenant}
								<option value={tenant._id}>{tenant.name}</option>
							{/each}
						</select>
					</div>
				{/if}
				<div>
					<label for="level-filter" class="mb-1 block text-sm font-medium text-gray-700">
						Territory Level
					</label>
					<select
						id="level-filter"
						on:change={(event) => handleFilterChange('level', event.target.value)}
						bind:value={$territoryFiltersForm.level}
						class="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					>
						<option value="">All Levels</option>
						{#each $territoryLevels as level}
							<option value={level.value}>{level.label}</option>
						{/each}
					</select>
				</div>
			</div>

			<!-- Territory levels display -->
			<div class="mb-5">
				<h3 class="mb-2 text-sm font-medium text-gray-700">Available Territory Levels</h3>
				<div class="flex flex-wrap gap-2">
					{#each $territoryLevels as level}
						<span
							class="rounded-full border px-3 py-1 text-xs font-medium
							${level.value === 'COUNTRY'
								? 'border-blue-200 bg-blue-100 text-blue-800'
								: level.value === 'PROVINCE'
									? 'border-green-200 bg-green-100 text-green-800'
									: level.value === 'TOWN'
										? 'border-yellow-200 bg-yellow-100 text-yellow-800'
										: level.value === 'TOWN_AREA'
											? 'border-purple-200 bg-purple-100 text-purple-800'
											: 'border-red-200 bg-red-100 text-red-800'}"
						>
							{level.label}
						</span>
					{/each}
				</div>
			</div>

			<!-- Filter action buttons -->
			<div class="flex justify-end gap-3">
				<button
					on:click={clearFilters}
					class="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900 focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 focus:outline-none"
				>
					<RefreshCw class="mr-1.5 h-4 w-4" />
					Clear Filters
				</button>
				<button
					type="button"
					class="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					on:click={applyFilters}
				>
					<Filter class="mr-1.5 h-4 w-4" />
					Apply Filters
				</button>
			</div>
		</div>

		{#if $isTerritoriesLoading}
			<div class="flex h-64 items-center justify-center" transition:fade>
				<div class="flex flex-col items-center">
					<Loader2 class="h-12 w-12 animate-spin text-blue-600" />
					<p class="mt-4 text-gray-600">Loading territories...</p>
				</div>
			</div>
		{:else if $territories.length === 0}
			<div
				transition:fade
				class="rounded-lg border border-gray-200 bg-white p-10 text-center shadow-sm"
			>
				<Map class="mx-auto mb-4 h-16 w-16 text-gray-400" />
				<h3 class="mb-2 text-lg font-medium text-gray-900">No Territories Found</h3>
				<p class="mb-6 text-gray-500">Get started by creating your first territory.</p>
				<button
					on:click={() => updateModalStatus('create', true)}
					class="inline-flex items-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-2.5 font-medium text-white shadow-md transition-colors hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
				>
					<Plus class="mr-2 h-5 w-5" />
					Create Territory
				</button>
			</div>
		{:else}
			<div
				transition:fade
				class="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md"
			>
				<div class="overflow-x-auto">
					<div class="mb-6">
						<ExportTerritory />
					</div>
					<table class="min-w-full divide-y divide-gray-200">
						<thead class="bg-gray-50">
							<tr>
								<th
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-600 uppercase"
									>ID</th
								>
								<th
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-600 uppercase"
									>Name</th
								>
								<th
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-600 uppercase"
									>Level</th
								>
								<th
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-600 uppercase"
									>Parent</th
								>
								<th
									class="px-6 py-3 text-right text-xs font-medium tracking-wider text-gray-600 uppercase"
									>Actions</th
								>
							</tr>
						</thead>
						<tbody class="divide-y divide-gray-200 bg-white">
							{#each $territories as territory, i}
								<tr class="transition-colors hover:bg-gray-50">
									<td class="px-6 py-4 whitespace-nowrap">
										<div class="font-mono text-xs text-gray-500">{territory._id}</div>
									</td>
									<td class="px-6 py-4 whitespace-nowrap">
										<div class="text-sm font-medium text-gray-900">{territory.name}</div>
									</td>
									<td class="px-6 py-4 whitespace-nowrap">
										<span
											class="rounded-full px-2.5 py-1 text-xs font-medium
											${territory.level === 'COUNTRY'
												? 'bg-blue-100 text-blue-800'
												: territory.level === 'PROVINCE'
													? 'bg-green-100 text-green-800'
													: territory.level === 'TOWN'
														? 'bg-yellow-100 text-yellow-800'
														: territory.level === 'TOWN_AREA'
															? 'bg-purple-100 text-purple-800'
															: 'bg-red-100 text-red-800'}"
										>
											{territory.level}
										</span>
									</td>
									<td class="px-6 py-4 whitespace-nowrap">
										<div class="text-sm text-gray-500">
											{#if territory.parentTerritoryId}
												<span class="font-mono text-xs">{territory.parentTerritoryId}</span>
											{:else}
												<span class="text-gray-400">-</span>
											{/if}
										</div>
									</td>
									<td class="px-6 py-4 text-right text-sm font-medium whitespace-nowrap">
										<div class="flex justify-end space-x-2">
											<button
												on:click={(event) => {
													setSelectedTerritory(territory);
													updateModalStatus('update', true);
												}}
												class="rounded-full p-1.5 text-blue-600 transition-colors hover:bg-blue-50"
												title="Edit territory"
											>
												<PencilLine class="h-5 w-5" />
											</button>

											<button
												on:click={(event) => {
													setSelectedTerritory(territory);
													updateModalStatus('delete', true);
												}}
												class="rounded-full p-1.5 text-red-600 transition-colors hover:bg-red-50"
												title="Delete territory"
											>
												<Trash2 class="h-5 w-5" />
											</button>
										</div>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				<div class="bg-gray-50 px-6 py-3 text-right text-sm text-gray-500">
					Showing {$territories.length} territories
				</div>
			</div>
		{/if}
	</div>
{/if}

<Modal
	isOpen={$modalStatus.create}
	on:close={() => {
		reset();
	}}
>
	<TerritoryForm editMode={false} />
</Modal>

<Modal
	isOpen={$modalStatus.update}
	on:close={() => {
		reset();
	}}
>
	<TerritoryForm
		territory={$selectedTerritory}
		editMode={true}
		territoryToEdit={$selectedTerritory}
	/>
</Modal>

<Modal
	isOpen={$modalStatus.delete}
	on:close={() => {
		reset();
	}}
>
	<DeleteTerritoryContent bind:territory={$selectedTerritory} />
</Modal>
