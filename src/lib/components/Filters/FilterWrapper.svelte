<script>
	import { Loader2, X, Filter } from 'lucide-svelte';
	import { createEventDispatcher } from 'svelte';
	import { fade } from 'svelte/transition';

	const dispatch = createEventDispatcher();

	export let loading = false;
	export let title = 'Filter';

	function resetFilters() {
		dispatch('clearFilters', {});
	}

	function applyFilters() {
		dispatch('applyFilters', {});
	}
</script>

<div
	class="relative mb-6 rounded-xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 p-5 shadow-md"
>
	<div class="mb-5 flex items-center border-b border-blue-100 pb-3">
		<div class="mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
			<Filter class="h-4 w-4 text-blue-600" />
		</div>
		<h3 class="text-lg font-semibold text-gray-800">{title}</h3>
	</div>

	<div class="mb-5">
		<slot />
	</div>

	<!-- Filter action buttons -->
	<div class="flex justify-end gap-3 pt-2">
		<button
			on:click={resetFilters}
			type="button"
			class="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 transition-all duration-200 hover:bg-gray-50 hover:shadow-sm focus:ring-2 focus:ring-gray-300 focus:outline-none"
		>
			<div class="flex items-center">
				<X class="mr-1.5 h-4 w-4 text-gray-500" />
				Clear Filters
			</div>
		</button>
		<button
			type="button"
			class="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:from-blue-600 hover:to-blue-700 hover:shadow focus:ring-2 focus:ring-blue-400 focus:outline-none"
			on:click={applyFilters}
		>
			<Filter class="mr-1.5 h-4 w-4" />
			Apply Filters
		</button>
	</div>

	{#if loading}
		<div
			class="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/80 backdrop-blur-sm"
			transition:fade={{ duration: 150 }}
		>
			<div class="flex flex-col items-center">
				<Loader2 class="h-8 w-8 animate-spin text-blue-500" />
				<span class="mt-2 text-sm font-medium text-blue-600">Loading...</span>
			</div>
		</div>
	{/if}
</div>
