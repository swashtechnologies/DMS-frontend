<script>
	import { handleDeleteProductCategory } from '../viewmodels/ProductCategoryManagerViewModel';
	export let productCategory = {};
</script>

<div class="w-full max-w-md rounded-lg bg-white p-6">
	<h3 class="mb-2 text-lg font-medium text-gray-900">Confirm Deletion</h3>
	<p class="mb-6 text-gray-500">
		Are you sure you want to delete product category "{productCategory?.name}"? This action cannot
		be undone.
	</p>
	<div class="flex justify-end space-x-4">
		<button
			on:click={() => handleDeleteProductCategory(productCategory)}
			class="rounded-lg bg-red-600 px-4 py-2 font-medium text-white transition-colors hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:outline-none"
		>
			Delete
		</button>
	</div>
</div>
