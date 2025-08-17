<script>
	import { onMount } from 'svelte';
	import { Search, Plus, Edit, Trash2, X, Check, Filter } from 'lucide-svelte';
	import Modal from '$lib/components/Modal.svelte';
	import SupplierForm from './SupplierForm.svelte';
	import DeleteSupplierContent from './DeleteSupplierContent.svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import {
		suppliers,
		selectedSupplier,
		isSuppliersLoading,
		isOperationOngoing,
		modalStatus,
		setSelectedSupplier
	} from '../viewmodels/SupplierManagerViewModel';

	import {
		reset,
		updateModalStatus,
		listFilteredSuppliers,
		closeCreateSupplierModal,
		closeUpdateSupplierModal,
		closeDeleteSupplierModal
	} from '../viewmodels/SupplierManagerViewModel';

	let filteredSuppliers = [];

	// Filter state
	let searchTerm = '';
	let showFilters = false;

	onMount(async () => {
		await listFilteredSuppliers();
		applyFilters();
	});

	// Apply filters and search to suppliers
	function applyFilters() {
		filteredSuppliers = $suppliers.filter((supplier) => {
			// Search term filter
			const searchMatch =
				!searchTerm ||
				supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
				supplier.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
				supplier.phoneNumber.toLowerCase().includes(searchTerm.toLowerCase());

			return searchMatch;
		});
	}

	// Reset filters
	function resetFilters() {
		searchTerm = '';

		applyFilters();
	}

	// Handle search input
	function handleSearch() {
		applyFilters();
	}
</script>

{#if !$modalStatus.create && !$modalStatus.update && !$modalStatus.delete}
	<div class="w-full p-4">
		<!-- Attractive Header -->
		<div class="mb-8 text-center">
			<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
				Supplier Manager
			</h1>
			<p class="mx-auto max-w-3xl text-xl text-gray-600">Manage your distributor's suppliers</p>
		</div>

		<!-- Create Journey Button -->
		{#if $userStore.role === 'ADMIN' || $userStore.role === 'NSM'}
			<div class="mb-6 flex justify-center">
				<button
					on:click={() => updateModalStatus('create', true)}
					class="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 text-lg font-semibold text-white shadow-lg transition-all hover:scale-105 hover:from-blue-600 hover:to-indigo-700 focus:outline-none"
				>
					+ Create New Supplier
				</button>
			</div>
		{/if}

		<!-- Filter section with clear and apply buttons -->

		<div class="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
			<div class="mb-4 flex items-center">
				<Filter class="mr-2 h-5 w-5 text-blue-600" />
				<h3 class="text-lg font-semibold text-gray-900">Filter Suppliers</h3>
			</div>
			<div class="mb-4 flex flex-wrap gap-4">
				<!-- Search Term -->
				<div class="flex-1">
					<label for="searchTerm" class="mb-1 block text-sm font-medium text-gray-700"
						>Search Term</label
					>
					<input
						id="searchTerm"
						type="text"
						bind:value={searchTerm}
						on:input={(event) => {
							/*handleFilterChange('name', event.target.value)*/
						}}
						placeholder="Search by supplier name, email or phone number..."
						class="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
				</div>
			</div>
			<!-- Filter action buttons -->
			<div class="flex justify-end gap-3">
				<button
					on:click={resetFilters}
					class="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:outline-none"
				>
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

		<!-- Suppliers table -->
		<div class="overflow-hidden rounded-lg bg-white shadow-md">
			{#if $isSuppliersLoading}
				<div class="flex items-center justify-center p-8">
					<div class="loader">Loading...</div>
				</div>
			{:else if filteredSuppliers.length === 0}
				<div class="flex flex-col items-center justify-center p-8 text-gray-500">
					<p class="text-lg">No suppliers found</p>
					<button
						on:click={() => {
							reset();
							updateModalStatus('create', true);
						}}
						class="mt-4 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
					>
						<Plus size={20} />
						Add Your First Supplier
					</button>
				</div>
			{:else}
				<div class="overflow-x-auto">
					<table class="min-w-full divide-y divide-gray-200">
						<thead class="bg-gray-50">
							<tr>
								<th
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>Name</th
								>
								<th
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>Contact</th
								>
								<th
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>Location</th
								>
								<th
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>Actions</th
								>
							</tr>
						</thead>
						<tbody class="divide-y divide-gray-200 bg-white">
							{#each filteredSuppliers as supplier}
								<tr class="hover:bg-gray-50">
									<td class="px-6 py-4 whitespace-nowrap">
										<div class="text-sm font-medium text-gray-900">{supplier.name}</div>
									</td>
									<td class="px-6 py-4">
										<div class="text-sm text-gray-900">{supplier.email}</div>
										<div class="text-sm text-gray-500">{supplier.phoneNumber}</div>
										{#if supplier.primaryContact}
											<div class="text-sm text-gray-500">Contact: {supplier.primaryContact}</div>
										{/if}
									</td>
									<td class="px-6 py-4">
										{#if supplier.city || supplier.province}
											<div class="text-sm text-gray-900">
												{supplier.city}{supplier.city && supplier.province
													? ', '
													: ''}{supplier.province}
											</div>
										{/if}
										{#if supplier.address}
											<div class="text-sm text-gray-500">{supplier.address}</div>
										{/if}
									</td>
									<td class="px-6 py-4 text-sm font-medium whitespace-nowrap">
										<div class="flex space-x-2">
											<!-- Edit button -->
											<button
												on:click={() => {
													reset();
													setSelectedSupplier(supplier);
													updateModalStatus('update', true);
												}}
												class="text-indigo-600 hover:text-indigo-900"
												title="Edit supplier"
											>
												<Edit size={18} />
											</button>
											<!-- Delete button -->
											<button
												on:click={() => {
													reset();
													setSelectedSupplier(supplier);
													updateModalStatus('delete', true);
												}}
												class="text-red-600 hover:text-red-900"
												title="Delete supplier"
											>
												<Trash2 size={18} />
											</button>
										</div>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</div>
	</div>
{/if}

{#if $modalStatus.create}
	<SupplierForm editMode={false} on:close={closeCreateSupplierModal} />
{/if}

{#if $modalStatus.update}
	<SupplierForm editMode={true} supplier={$selectedSupplier} on:close={closeUpdateSupplierModal} />
{/if}

<Modal isOpen={$modalStatus.delete} on:close={closeDeleteSupplierModal}>
	<DeleteSupplierContent supplier={$selectedSupplier} />
</Modal>

<style>
	.loader {
		border: 4px solid #f3f3f3;
		border-radius: 50%;
		border-top: 4px solid #3498db;
		width: 40px;
		height: 40px;
		animation: spin 1s linear infinite;
	}

	@keyframes spin {
		0% {
			transform: rotate(0deg);
		}
		100% {
			transform: rotate(360deg);
		}
	}
</style>
