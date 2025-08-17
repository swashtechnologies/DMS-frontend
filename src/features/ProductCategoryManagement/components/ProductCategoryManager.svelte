<script>
	import {
		updateModalStatus,
		modalStatus,
		productCategoryFiltersForm,
		isProductCategoriesLoading,
		filteredProductCategories,
		handleFilterChange,
		paginationData,
		tenants,
		clearFilters,
		fetchTenantsForProductCategory,
		fetchProductCategories,
		applyFilters,
		selectedProductCategory,
		setSelectedProductCategory,
		reset,
		fetchFilteredProductCategories
	} from '../viewmodels/ProductCategoryManagerViewModel';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { fade, fly } from 'svelte/transition';
	import { onMount } from 'svelte';
	import Modal from '$lib/components/Modal.svelte';
	import ProductCategoryForm from './ProductCategoryForm.svelte';
	import DeleteProductCategoryContent from './DeleteProductCategoryContent.svelte';
	import {
		Search,
		Filter,
		X,
		Plus,
		Edit,
		Trash,
		Delete,
		ChevronLeft,
		ChevronRight,
		Check,
		XCircle,
		ArrowLeft,
		ArrowRight,
		Trash2
	} from 'lucide-svelte';

	onMount(async () => {
		await fetchFilteredProductCategories();
		if ($userStore.role == 'ADMIN') {
			await fetchTenantsForProductCategory();
		}
		await fetchProductCategories();
	});
</script>

{#if !$modalStatus.create && !$modalStatus.update && !$modalStatus.delete}
	<div class="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
		<div class="mx-auto max-w-7xl p-6">
			<!-- Header Section -->

			<header
				class="mb-8 rounded-xl border border-white/20 bg-white/70 p-6 shadow-lg backdrop-blur-lg"
				transition:fade
			>
				<div class="flex items-center justify-between">
					<div>
						<h1 class="text-3xl font-bold text-blue-600">Product Category Management</h1>
						<p class="mt-2 text-gray-500">Manage product categories and their hierarchy</p>
					</div>
					<button
						on:click={() => {
							reset();
							updateModalStatus('create', true);
						}}
						class="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
					>
						Create Category
					</button>
				</div>
			</header>

			<!-- Filter Section -->

			<div class="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
				<div class="mb-4 flex items-center">
					<Filter class="mr-2 h-5 w-5 text-blue-600" />
					<h3 class="text-lg font-semibold text-gray-900">Filter Product Categories</h3>
				</div>

				<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
					<!-- Category Search Input -->
					<div>
						<label for="category-search" class="mb-1 block text-sm font-medium text-gray-700">
							Search Category
						</label>
						<div class="relative">
							<input
								id="category-search"
								type="text"
								bind:value={$productCategoryFiltersForm.name}
								on:input={(event) => handleFilterChange('name', event.target.value)}
								placeholder="Enter Category Name"
								class="w-full rounded-lg border border-gray-300 px-4 py-2 pr-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
							/>
							<div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
								<Search class="h-5 w-5 text-gray-400" />
							</div>
						</div>
					</div>

					<!-- Tenant Filter -->
					{#if $userStore.role == 'ADMIN'}
						<div>
							<label for="tenant-filter" class="mb-1 block text-sm font-medium text-gray-700">
								Tenant
							</label>
							<select
								id="tenant-filter"
								bind:value={$productCategoryFiltersForm.tenantId}
								on:change={(event) => handleFilterChange('tenantId', event.target.value)}
								class="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
							>
								<option value="">Select Tenant</option>
								{#each $tenants as tenant}
									<option value={tenant._id}>{tenant.name}</option>
								{/each}
							</select>
						</div>
					{/if}
				</div>

				<!-- Filter action buttons -->
				<div class="mt-4 flex justify-end gap-3">
					<button
						on:click={clearFilters}
						class="flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:outline-none"
					>
						<X class="mr-1.5 h-4 w-4" />
						Clear Filters
					</button>
					<button
						on:click={applyFilters}
						class="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					>
						<Filter class="mr-1.5 h-4 w-4" />
						Apply Filters
					</button>
				</div>
			</div>

			<!-- Product Categories Table -->

			<div class="overflow-hidden rounded-lg bg-white shadow-md">
				{#if $isProductCategoriesLoading}
					<div class="flex items-center justify-center p-8">
						<div class="loader">Loading...</div>
					</div>
				{:else if $filteredProductCategories.length === 0}
					<div class="flex flex-col items-center justify-center p-8 text-gray-500">
						<p class="text-lg">No product categories found</p>
						<button
							on:click={() => {
								reset();
								updateModalStatus('create', true);
							}}
							class="mt-4 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
						>
							<Plus size={20} />
							Add Your First Product Category
						</button>
					</div>
				{:else}
					<div class="overflow-x-auto">
						<table class="min-w-full divide-y divide-gray-200">
							<thead class="bg-gray-50">
								<tr>
									<th
										class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>
										Name
									</th>
									<th
										class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>
										Tenant
									</th>
									<th
										class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>
										Actions
									</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-gray-200 bg-white">
								{#each $filteredProductCategories as category}
									<tr class="hover:bg-gray-50">
										<td class="px-6 py-4 whitespace-nowrap">
											<div class="text-sm font-medium text-gray-900">{category.name}</div>
										</td>
										<td class="px-6 py-4">
											<div class="text-sm text-gray-900">{category.tenantId}</div>
										</td>
										<td class="px-6 py-4 text-sm font-medium whitespace-nowrap">
											<div class="flex space-x-2">
												<!-- Edit button -->
												<button
													on:click={() => {
														reset();
														setSelectedProductCategory(category);
														updateModalStatus('update', true);
													}}
													class="text-indigo-600 hover:text-indigo-900"
													title="Edit product category"
												>
													<Edit size={18} />
												</button>
												<!-- Delete button -->
												<button
													on:click={() => {
														reset();
														setSelectedProductCategory(category);
														updateModalStatus('delete', true);
													}}
													class="text-red-600 hover:text-red-900"
													title="Delete product category"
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

			<!-- Pagination -->

			<section
				class="mt-8 flex items-center justify-between rounded-lg border border-gray-100 bg-white p-4 shadow-sm"
			>
				<div class="flex items-center space-x-4">
					<button
						disabled={$paginationData.currentPage === 1}
						on:click={() => handleFilterChange({ page: $paginationData.currentPage - 1 })}
						class="flex items-center justify-center rounded-md bg-blue-50 px-4 py-2 text-blue-600
                               transition-colors duration-200
                               hover:bg-blue-100
                               disabled:bg-gray-100 disabled:text-gray-400"
					>
						<ChevronLeft class="mr-2" size={20} />
						Previous
					</button>

					<span class="text-gray-600">
						Page
						<span class="mx-1 font-semibold text-blue-600">
							{$paginationData.currentPage}
						</span>
						of
						<span class="ml-1 font-semibold text-gray-800">
							{$paginationData.totalPages}
						</span>
					</span>

					<button
						disabled={$paginationData.currentPage === $paginationData.totalPages}
						on:click={() => handleFilterChange({ page: $paginationData.currentPage + 1 })}
						class="flex items-center justify-center rounded-md bg-blue-50 px-4 py-2 text-blue-600
                               transition-colors duration-200
                               hover:bg-blue-100
                               disabled:bg-gray-100 disabled:text-gray-400"
					>
						Next
						<ChevronRight class="ml-2" size={20} />
					</button>
				</div>

				<div class="rounded-full bg-gray-50 px-4 py-2 text-gray-600">
					Total Items:
					<span class="ml-1 font-semibold text-gray-800">
						{$paginationData.totalCount}
					</span>
				</div>
			</section>
		</div>
	</div>
{/if}

<Modal isOpen={$modalStatus.delete} on:close={() => reset()}>
	<DeleteProductCategoryContent productCategory={$selectedProductCategory} />
</Modal>

<Modal isOpen={$modalStatus.create} on:close={() => reset()}>
	<ProductCategoryForm editMode={false} />
</Modal>

<Modal isOpen={$modalStatus.update} on:close={() => reset()}>
	<ProductCategoryForm editMode={true} categoryData={$selectedProductCategory} />
</Modal>
