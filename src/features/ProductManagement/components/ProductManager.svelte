<script>
	import { onMount } from 'svelte';
	import {
		modalStatus,
		setSelectedProduct,
		isProductsLoading,
		tenants,
		products,
		paginationData,
		productFiltersForm,
		productCategories,
		handleFilterChange,
		selectedProduct
	} from '../viewmodels/ProductManagerViewModel';
	import {
		reset,
		updateModalStatus,
		fetchFilteredProducts,
		applyFilters,
		fetchProductCategories,
		clearFilters,
		fetchTenantsForProductForm
	} from '../viewmodels/ProductManagerViewModel';
	import Modal from '$lib/components/Modal.svelte';
	import DeleteProductContent from './DeleteProductContent.svelte';
	import ProductForm from './ProductForm.svelte';
	import ExcelProductExport from './ExcelProductExport.svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import {
		Key,
		Pencil,
		Plus,
		Search,
		Trash,
		X,
		Filter,
		Check,
		XCircle,
		CheckCircle,
		ChevronLeft,
		ChevronRight,
		Download,
		FileSpreadsheet,
		Info
	} from 'lucide-svelte';
	import createAssetUrl from '$lib/createAssetUrl';

	onMount(async () => {
		await fetchFilteredProducts();
		if ($userStore.role == 'ADMIN') {
			await fetchTenantsForProductForm();
		}
		await fetchProductCategories();
	});
</script>

{#if !$modalStatus.create && !$modalStatus.update && !$modalStatus.delete && !$modalStatus.export}
	<div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
		<div class="mx-auto max-w-7xl p-6">
			<!-- Header Section -->
			<header
				class="mb-8 rounded-xl border border-white/20 bg-white/90 p-6 shadow-lg backdrop-blur-lg"
			>
				<div class="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<div>
						<h1 class="text-3xl font-bold text-indigo-700">Product Management</h1>
						<p class="mt-2 text-gray-600">Manage your product catalog efficiently</p>
					</div>
					<div class="flex space-x-4">
						<button
							on:click={() => {
								updateModalStatus('export', true);
							}}
							class="rounded-lg bg-emerald-600 px-6 py-3 text-white transition-all hover:bg-emerald-700 hover:shadow-md"
						>
							<span class="flex items-center gap-2">
								<FileSpreadsheet size={20} />
								Export to Excel
							</span>
						</button>
						<button
							on:click={() => {
								reset();
								updateModalStatus('create', true);
							}}
							class="rounded-lg bg-indigo-600 px-6 py-3 text-white transition-all hover:bg-indigo-700 hover:shadow-md"
						>
							<span class="flex items-center gap-2">
								<Plus size={20} />
								Create Product
							</span>
						</button>
					</div>
				</div>
			</header>

			<!-- Filters Section -->
			<section class="mb-8 rounded-xl bg-white/90 p-6 shadow-md">
				<h2 class="mb-4 text-xl font-semibold text-gray-700">Filters</h2>

				<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
					<!-- Search Filter -->
					<div>
						<label for="product-search" class="mb-2 block text-sm font-medium text-gray-700">
							Search Product
						</label>
						<div class="relative">
							<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
								<Search class="h-5 w-5 text-gray-400" />
							</div>
							<input
								type="text"
								id="product-search"
								bind:value={$productFiltersForm.name}
								on:input={() => handleFilterChange('name', $productFiltersForm.name)}
								placeholder="Enter Product Name"
								class="w-full rounded-lg border border-gray-300 py-2 pr-4 pl-10 focus:border-indigo-500 focus:ring-indigo-500"
							/>
						</div>
					</div>

					<!-- Tenant Filter -->
					{#if $userStore.role == 'ADMIN'}
						<div>
							<label for="tenant-filter" class="mb-2 block text-sm font-medium text-gray-700">
								Tenant
							</label>
							<select
								id="tenant-filter"
								bind:value={$productFiltersForm.tenantId}
								on:change={() => handleFilterChange('tenantId', $productFiltersForm.tenantId)}
								class="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
							>
								<option value="">All Tenants</option>
								{#each $tenants as tenant}
									<option value={tenant._id}>{tenant.name}</option>
								{/each}
							</select>
						</div>
					{/if}

					<!-- Category Filter -->
					<div>
						<label for="category-filter" class="mb-2 block text-sm font-medium text-gray-700">
							Category
						</label>
						<select
							id="category-filter"
							bind:value={$productFiltersForm.categoryId}
							on:change={() => handleFilterChange('categoryId', $productFiltersForm.categoryId)}
							class="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
						>
							<option value="">All Categories</option>
							{#each $productCategories as category}
								<option value={category._id}>{category.name}</option>
							{/each}
						</select>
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
			</section>

			<!-- Products Card Grid Section -->
			<section class="mb-8">
				{#if $isProductsLoading}
					<div class="flex justify-center py-10">
						<div
							class="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"
						></div>
					</div>
				{:else if $products.length === 0}
					<div class="rounded-xl bg-white p-10 text-center shadow-md">
						<XCircle class="mx-auto h-12 w-12 text-gray-400" />
						<h3 class="mt-2 text-lg font-medium text-gray-900">No products found</h3>
						<p class="mt-1 text-gray-500">Try adjusting your search or filter criteria.</p>
					</div>
				{:else}
					<div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
						{#each $products as product}
							<div
								class="group overflow-hidden rounded-xl bg-white shadow-md transition-all hover:shadow-lg"
							>
								<!-- Product Image -->
								<div class="relative h-48 overflow-hidden bg-gray-100">
									{#if product.productPhoto}
										<img
											src={createAssetUrl(product.productPhoto)}
											alt={product.name}
											class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
										/>
									{:else if product.imageUrl}
										<img
											src={product.imageUrl}
											alt={product.name}
											class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
										/>
									{:else}
										<div
											class="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-100"
										>
											<span class="text-6xl font-bold text-indigo-300"
												>{product.name.charAt(0)}</span
											>
										</div>
									{/if}

									<!-- Action buttons overlay -->
									<div
										class="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100"
									>
										<div class="flex space-x-3">
											<button
												on:click={() => {
													setSelectedProduct(product);
													updateModalStatus('update', true);
												}}
												class="rounded-full bg-white p-2 text-indigo-600 shadow-md transition-all hover:bg-indigo-50"
												title="Edit Product"
											>
												<Pencil size={18} />
											</button>
											<button
												on:click={() => {
													setSelectedProduct(product);
													updateModalStatus('delete', true);
												}}
												class="rounded-full bg-white p-2 text-red-600 shadow-md transition-all hover:bg-red-50"
												title="Delete Product"
											>
												<Trash size={18} />
											</button>
										</div>
									</div>
								</div>

								<!-- Product Info -->
								<div class="p-4">
									<div class="mb-2 flex items-center justify-between">
										<h3 class="line-clamp-1 text-lg font-semibold text-gray-800">{product.name}</h3>
									</div>

									{#if product.description}
										<p class="mb-3 line-clamp-2 text-sm text-gray-600">{product.description}</p>
									{/if}

									<div class="mb-3 flex flex-wrap gap-2">
										{#if product.tenantId}
											<span class="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
												Tenant: {product.tenantId}
											</span>
										{/if}

										{#if product.categoryId}
											<span class="rounded-full bg-indigo-50 px-3 py-1 text-xs text-indigo-700">
												Product Category: {product.categoryId}
											</span>
										{/if}
									</div>

									<div class="flex items-end justify-between border-t border-gray-100 pt-3">
										<div>
											<div class="text-xs text-gray-500">Market Price</div>
											<div class="text-lg font-bold text-gray-900">
												₹{product.mrp?.toFixed(2) || '0.00'}
											</div>
										</div>
										<div class="text-right">
											<div class="text-xs text-gray-500">Retail List Price</div>
											<div class="text-lg font-medium text-indigo-600">
												₹{product.rlp?.toFixed(2) || '0.00'}
											</div>
										</div>
									</div>

									<!-- View details button -->
									<button
										class="mt-4 w-full rounded-lg bg-indigo-50 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
										on:click={() => {
											setSelectedProduct(product);
											updateModalStatus('update', true);
										}}
									>
										View Details
									</button>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</section>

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

{#if $modalStatus.create}
	<ProductForm on:close={() => updateModalStatus('create', false)} />
{:else if $modalStatus.update}
	<ProductForm
		editMode={true}
		productData={$selectedProduct}
		on:close={() => updateModalStatus('update', false)}
	/>
{:else if $modalStatus.export}
	<ExcelProductExport on:close={() => updateModalStatus('export', false)} />
{/if}

<Modal isOpen={$modalStatus.delete} on:close={() => updateModalStatus('delete', false)}>
	<DeleteProductContent product={$selectedProduct} />
</Modal>
