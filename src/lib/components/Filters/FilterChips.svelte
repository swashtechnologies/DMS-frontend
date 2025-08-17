<script>
	import { X } from 'lucide-svelte';
	export let filterStore;

	$: activeFilters = Array.from($filterStore).map((key) => ({
		key,
		...$filterStore.filters[key]
	}));
</script>

{#if activeFilters.length > 0}
	<div class="mt-4 flex flex-wrap items-center gap-2">
		<div class="flex flex-1 flex-wrap gap-2">
			{#each activeFilters as filter}
				<button
					class="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-sm
                 text-blue-700 transition-colors hover:bg-blue-100"
					on:click={() => filterStore.removeFilter(filter.key)}
				>
					{console.log(filter)}
					{filter.value}
					<X class="h-3 w-3" />
				</button>
			{/each}
		</div>

		<button
			class="text-sm text-gray-500 transition-colors hover:text-gray-700"
			on:click={() => filterStore.clearFilters()}
		>
			Clear all
		</button>
	</div>
{/if}
