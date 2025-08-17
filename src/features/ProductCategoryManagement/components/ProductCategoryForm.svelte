<script>
	import { createEventDispatcher, onMount } from 'svelte';
	import { writable } from 'svelte/store';
	import {
		productCategories,
		tenants,
		isOperationOngoing
	} from '../viewmodels/ProductCategoryManagerViewModel';

	import {
		handleCreateProductCategory,
		handleUpdateProductCategory
	} from '../viewmodels/ProductCategoryManagerViewModel';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';

	const dispatch = createEventDispatcher();

	// Props
	export let editMode = false;
	export let categoryData = null;

	let productCategory = writable({
		tenantId: $userStore.tenantId,
		name: '',
		parentCategoryId: null
	});

	let formTitle = editMode ? 'Edit Product Category' : 'Create Product Category';
	let formSubtitle = editMode ? 'Update product category details' : 'Create a new product category';
	let buttonText = editMode ? 'Update' : 'Create';

	// Initialize form data if in edit mode
	onMount(async () => {
		if (editMode && categoryData) {
			productCategory.set(categoryData);
		}
	});

	async function handleSubmit(event) {
		event.preventDefault();
		if (editMode) {
			await handleUpdateProductCategory($productCategory);
		} else {
			await handleCreateProductCategory($productCategory);
		}
	}

	function handleCancel() {
		dispatch('cancel');
	}
</script>

<div class="w-full max-w-2xl overflow-hidden rounded-lg bg-white shadow-md">
	<div class="border-b border-gray-200 bg-gray-50 p-6">
		<h2 class="text-xl font-semibold text-gray-800">{formTitle}</h2>
		<p class="mt-1 text-sm text-gray-500">{formSubtitle}</p>
	</div>

	<form on:submit={handleSubmit} class="space-y-4 p-6">
		<!-- Name Field -->
		<div class="space-y-1">
			<label for="name" class="block text-sm font-medium text-gray-700"
				>Name <span class="text-red-500">*</span></label
			>
			<input
				type="text"
				id="name"
				bind:value={$productCategory.name}
				placeholder="Enter Product Category Name"
				class="w-full rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:ring-blue-500 focus:outline-none sm:text-sm"
				required
			/>
		</div>

		<!-- Tenant Field -->
		{#if $userStore.role === 'ADMIN'}
			<div class="space-y-1">
				<label for="tenantField" class="block text-sm font-medium text-gray-700"
					>Tenant <span class="text-red-500">*</span></label
				>
				<select
					id="tenantField"
					bind:value={$productCategory.tenantId}
					class="w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:ring-blue-500 focus:outline-none sm:text-sm"
					required
				>
					<option value="" disabled>Select Tenant</option>
					{#each $tenants as tenant}
						<option value={tenant._id}>{tenant.name}</option>
					{/each}
				</select>
			</div>
		{/if}

		<!-- Parent Category Field -->
		<div class="space-y-1">
			<label for="parentCategoryField" class="block text-sm font-medium text-gray-700"
				>Parent Category</label
			>
			<div class="relative">
				<select
					id="parentCategoryField"
					bind:value={$productCategory.parentCategoryId}
					class="w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:ring-blue-500 focus:outline-none sm:text-sm"
				>
					<option value={null}>No Parent Category</option>
					{#each $productCategories as category}
						<option value={category._id}>{category.name}</option>
					{/each}
				</select>
				<div
					class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700"
				>
					<svg class="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
						<path
							d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
						/>
					</svg>
				</div>
			</div>
		</div>

		<!-- Form Actions -->
		<div class="flex space-x-3 pt-4">
			<button
				type="submit"
				class="flex w-full justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
				disabled={$isOperationOngoing}
			>
				{#if $isOperationOngoing}
					<svg
						class="mr-2 -ml-1 h-4 w-4 animate-spin text-white"
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
					>
						<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"
						></circle>
						<path
							class="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
						></path>
					</svg>
					Processing...
				{:else}
					{buttonText} Product Category
				{/if}
			</button>
			<button
				type="button"
				on:click={handleCancel}
				class="flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
			>
				Cancel
			</button>
		</div>
	</form>
</div>
