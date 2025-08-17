<script>
	import { onMount } from 'svelte';
	import { writable } from 'svelte/store';
	import { createEventDispatcher } from 'svelte';
	import {
		tenants,
		productCategories,
		isCategorySelectionEnabled,
		handleCreateProduct,
		handleUpdateProduct,
		fetchProductCategoriesForProductForm,
		handleTenantChange
	} from '../viewmodels/ProductManagerViewModel';
	import AttributeList from './AttributeList.svelte';
	import {
		Package,
		Building,
		Tag,
		DollarSign,
		Image as ImageIcon,
		X,
		Upload,
		Search,
		Briefcase
	} from 'lucide-svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';

	export let editMode = false;
	export let productData = null;
	const dispatch = createEventDispatcher();

	const formData = writable({
		name: '',
		tenantId: $userStore.tenantId,
		categoryId: '',
		brand: '',
		subBrand: '',
		mrp: 0,
		rlp: 0,
		sku: '',
		productPhoto: null,
		productPhotoUrl: '',
		attributes: []
	});

	let showCategoryDropdown = false;
	let searchTerm = '';
	let filteredCategories = [];
	let productPhotoPreview = null;
	let fileInput;

	function filterCategories() {
		if (!searchTerm.trim()) {
			filteredCategories = $productCategories;
		} else {
			const term = searchTerm.toLowerCase();
			filteredCategories = $productCategories.filter((category) =>
				category.name.toLowerCase().includes(term)
			);
		}
		showCategoryDropdown = true;
	}

	function selectCategory(category) {
		$formData.categoryId = category._id;
		searchTerm = category.name;
		showCategoryDropdown = false;
	}

	function handleFileChange(event) {
		const file = event.target.files[0];
		if (file) {
			$formData.productPhoto = file;

			// Create preview URL
			const reader = new FileReader();
			reader.onload = (e) => {
				productPhotoPreview = e.target.result;
			};
			reader.readAsDataURL(file);
		}
	}

	function removeproductPhoto() {
		$formData.productPhoto = null;
		productPhotoPreview = null;
		if (fileInput) {
			fileInput.value = '';
		}
	}

	onMount(async () => {
		// Initialize the form
		if (editMode && productData) {
			formData.set(productData);

			// Set productPhoto preview if productPhoto exists
			if (productData.productPhotoUrl) {
				productPhotoPreview = productData.productPhotoUrl;
			}

			// Set search term to selected category name if in edit mode
			if (productData.categoryId) {
				const selectedCategory = $productCategories.find((c) => c._id === productData.categoryId);
				if (selectedCategory) {
					searchTerm = selectedCategory.name;
				}
			}
		}

		if ($userStore.tenantId) {
			await fetchProductCategoriesForProductForm({ tenantId: $userStore.tenantId });
			isCategorySelectionEnabled.set(true);
		}

		// Initialize filtered categories
		filteredCategories = $productCategories;

		// Close dropdown when clicking outside
		const handleClickOutside = (event) => {
			const dropdown = document.getElementById('category-dropdown');
			const input = document.getElementById('product_category');
			if (dropdown && !dropdown.contains(event.target) && event.target !== input) {
				showCategoryDropdown = false;
			}
		};

		document.addEventListener('click', handleClickOutside);

		return () => {
			document.removeEventListener('click', handleClickOutside);
		};
	});

	async function handleSubmit(event) {
		event.preventDefault();
		// Handle form submission
		const formDataWithproductPhoto = new FormData();

		// Append all form fields
		Object.entries($formData).forEach(([key, value]) => {
			if (key === 'productPhoto') {
				// Only append if it's a File (not a URL or string)
				if (value instanceof File) {
					formDataWithproductPhoto.append('productPhoto', value, value.name);
				}
			} else if (key === 'attributes') {
				// Stringify attributes (assuming it's an object or array)
				formDataWithproductPhoto.append('attributes', JSON.stringify(value));
			} else if (
				typeof value === 'string' ||
				typeof value === 'number' ||
				typeof value === 'boolean'
			) {
				// Append basic types directly
				formDataWithproductPhoto.append(key, value.toString());
			} else if (value === null || value === undefined) {
				// Skip null or undefined
				// Optionally log or ignore silently
			} else {
				// Warn about unexpected object types
				console.warn(`Skipping key "${key}" as it's an unsupported object:`, value);
			}
		});

		if (editMode) {
			await handleUpdateProduct(formDataWithproductPhoto);
		} else {
			await handleCreateProduct(formDataWithproductPhoto);
		}

		formData.set({
			name: '',
			tenantId: '',
			categoryId: '',
			brand: '',
			subBrand: '',
			mrp: 0,
			rlp: 0,
			sku: '',
			productPhoto: null,
			productPhotoUrl: '',
			attributes: []
		});
		productPhotoPreview = null;
	}
</script>

<form
	class="mx-auto max-w-4xl rounded-xl bg-gradient-to-br from-blue-50 to-white p-8 shadow-xl"
	on:submit={async (event) => handleSubmit(event)}
>
	<div class="mb-8 border-b border-blue-100 pb-4">
		<h2
			class="bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-2xl font-bold text-transparent"
		>
			{editMode ? 'Edit Product' : 'Create Product'}
		</h2>
		<p class="text-gray-600">
			{editMode
				? 'Update product information and images'
				: 'Create a new product with details and images'}
		</p>
	</div>

	<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
		<!-- Left Column - productPhoto Upload -->
		<div class="md:col-span-1">
			<div class="mb-4 flex flex-col items-center">
				<div class="mb-2 text-center">
					<label class="mb-1 block text-sm font-medium text-gray-700">Product productPhoto</label>
					<div
						class="relative flex h-56 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-blue-200 bg-gradient-to-br from-blue-50 to-gray-100"
						on:click={() => fileInput && fileInput.click()}
						on:keydown={(e) => e.key === 'Enter' && fileInput && fileInput.click()}
						tabindex="0"
						role="button"
					>
						{#if productPhotoPreview}
							<img
								src={productPhotoPreview}
								alt="Product preview"
								class="h-full w-full object-contain p-2"
							/>
							<button
								type="button"
								class="absolute top-2 right-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
								on:click|stopPropagation={removeproductPhoto}
							>
								<X size={16} />
							</button>
						{:else}
							<div class="p-4 text-center">
								<ImageIcon size={48} class="mx-auto text-blue-400" />
								<p class="mt-2 text-sm text-gray-500">Click to upload product image</p>
								<p class="text-xs text-gray-400">PNG, JPG up to 5MB</p>
							</div>
						{/if}
					</div>
					<input
						type="file"
						accept="image/*"
						bind:this={fileInput}
						on:change={handleFileChange}
						class="hidden"
					/>
				</div>
				<button
					type="button"
					class="flex items-center justify-center gap-2 rounded-lg bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700 transition-all duration-200 hover:bg-blue-200"
					on:click={() => fileInput && fileInput.click()}
				>
					<Upload size={16} />
					{productPhotoPreview ? 'Change productPhoto' : 'Upload productPhoto'}
				</button>
			</div>
		</div>

		<!-- Right Column - Form Fields -->
		<div class="md:col-span-2">
			<!-- Tenant Select -->
			{#if $userStore.role == 'ADMIN'}
				<div class="mb-4">
					<label
						for="tenant"
						class="mb-1 block flex items-center gap-1 text-sm font-medium text-gray-700"
					>
						<Building size={16} class="text-blue-600" />
						Select a Tenant:
					</label>
					<select
						id="tenant"
						class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 p-2.5 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring focus:ring-blue-200"
						bind:value={$formData.tenantId}
						on:change={(e) => {
							handleTenantChange(e);
						}}
					>
						<option value="" disabled>Select a tenant</option>
						{#each $tenants as tenant}
							<option value={tenant._id}>{tenant.name}</option>
						{/each}
					</select>
				</div>
			{/if}

			<!-- Product Category Dropdown (Searchable) -->
			<div class="mb-4">
				<label
					for="product_category"
					class="mb-1 block flex items-center gap-1 text-sm font-medium text-gray-700"
				>
					<Tag size={16} class="text-blue-600" />
					Select a Product Category:
				</label>
				<div class="relative">
					<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
						<Search size={16} class="text-gray-400" />
					</div>
					<input
						type="text"
						id="product_category"
						placeholder="Search categories..."
						bind:value={searchTerm}
						on:input={filterCategories}
						on:focus={filterCategories}
						class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 p-2.5 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring focus:ring-blue-200"
						disabled={!$isCategorySelectionEnabled}
					/>
					{#if showCategoryDropdown}
						<div
							class="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-blue-200 bg-white shadow-lg"
							id="category-dropdown"
						>
							{#if filteredCategories.length === 0}
								<div class="p-3 text-center text-gray-500">No categories found</div>
							{:else}
								{#each filteredCategories as category}
									<div
										class="cursor-pointer p-3 transition-colors duration-150 hover:bg-blue-50"
										on:click={() => selectCategory(category)}
										on:keydown={(e) => {
											if (e.key === 'Enter' || e.key === ' ') {
												selectCategory(category);
											}
										}}
										tabindex="0"
										role="button"
									>
										{category.name}
									</div>
								{/each}
							{/if}
						</div>
					{/if}
				</div>
			</div>

			<!-- Product Name and SKU -->
			<div class="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label
						for="product_name"
						class="mb-1 block flex items-center gap-1 text-sm font-medium text-gray-700"
					>
						<Package size={16} class="text-blue-600" />
						Product Name
					</label>
					<input
						type="text"
						id="product_name"
						placeholder="Enter a Product Name"
						bind:value={$formData.name}
						class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 p-2.5 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring focus:ring-blue-200"
					/>
				</div>
				<div>
					<label
						for="sku"
						class="mb-1 block flex items-center gap-1 text-sm font-medium text-gray-700"
					>
						<Tag size={16} class="text-blue-600" />
						SKU
					</label>
					<input
						type="text"
						id="sku"
						placeholder="Enter Product SKU (Optional)"
						bind:value={$formData.sku}
						class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 p-2.5 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring focus:ring-blue-200"
					/>
				</div>
			</div>

			<!-- Brand and Sub Brand -->
			<div class="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label
						for="brand"
						class="mb-1 block flex items-center gap-1 text-sm font-medium text-gray-700"
					>
						<Briefcase size={16} class="text-blue-600" />
						Brand
					</label>
					<input
						type="text"
						id="brand"
						placeholder="Enter a Product Brand"
						bind:value={$formData.brand}
						class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 p-2.5 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring focus:ring-blue-200"
					/>
				</div>
				<div>
					<label
						for="sub_brand"
						class="mb-1 block flex items-center gap-1 text-sm font-medium text-gray-700"
					>
						<Briefcase size={16} class="text-blue-600" />
						Sub Brand
					</label>
					<input
						type="text"
						id="sub_brand"
						placeholder="Enter a Product Sub Brand"
						bind:value={$formData.subBrand}
						class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 p-2.5 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring focus:ring-blue-200"
					/>
				</div>
			</div>

			<!-- MRP and RLP -->
			<div class="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label
						for="mrp"
						class="mb-1 block flex items-center gap-1 text-sm font-medium text-gray-700"
					>
						<DollarSign size={16} class="text-blue-600" />
						MRP
					</label>
					<input
						type="number"
						id="mrp"
						min="0"
						step="0.01"
						placeholder="Enter Maximum Retail Price"
						bind:value={$formData.mrp}
						class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 p-2.5 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring focus:ring-blue-200"
					/>
				</div>
				<div>
					<label
						for="rlp"
						class="mb-1 block flex items-center gap-1 text-sm font-medium text-gray-700"
					>
						<DollarSign size={16} class="text-blue-600" />
						RLP
					</label>
					<input
						type="number"
						id="rlp"
						min="0"
						step="0.01"
						placeholder="Enter Retail List Price"
						bind:value={$formData.rlp}
						class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 p-2.5 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring focus:ring-blue-200"
					/>
				</div>
			</div>
		</div>
	</div>

	<!-- AttributeList component -->
	<div class="mt-8 rounded-lg border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-4">
		<h3 class="mb-3 text-lg font-medium text-gray-700">Product Attributes</h3>
		<AttributeList
			attributes={$formData.attributes}
			on:update={(event) => ($formData.attributes = event.detail.attributes)}
			class="w-full"
		/>
	</div>

	<!-- Form Actions -->
	<div class="mt-8 flex space-x-4">
		<div class="flex-1">
			<button
				type="submit"
				class="w-full transform rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 font-medium text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
			>
				{editMode ? 'Update Product' : 'Create Product'}
			</button>
		</div>
		<div class="flex-1">
			<button
				type="button"
				on:click={() => dispatch('close')}
				class="w-full rounded-lg bg-gradient-to-r from-gray-200 to-gray-300 px-6 py-3 font-medium text-gray-700 transition-all duration-200 hover:from-gray-300 hover:to-gray-400 focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 focus:outline-none"
			>
				Cancel
			</button>
		</div>
	</div>
</form>
