<script>
	import { ChevronDown } from 'lucide-svelte';
	export let id = '';
	export let label = '';
	export let field = '';
	export let options = [];
	export let filterStore = {};
	export let multiple = false;

	// Initialize selected value from filterStore if available
	let selected = $filterStore[field] || (multiple ? [] : '');

	// Update selected when filterStore changes externally (like reset)
	$: if ($filterStore && $filterStore[field] !== undefined) {
		selected = $filterStore[field];
	} else {
		selected = multiple ? [] : '';
	}

	function handleChange(event) {
		if (multiple) {
			selected = Array.from(event.target.selectedOptions).map((option) => option.value);
		} else {
			selected = event.target.value;
		}

		// Use the set method from the new filterStore format
		if (selected === '' || (Array.isArray(selected) && selected.length === 0)) {
			filterStore.remove(field);
		} else {
			filterStore.set(field, selected);
		}
	}
</script>

<div class="flex flex-col gap-2">
	<label for={field} class="text-sm font-medium text-gray-700">
		{label}
	</label>
	<div class="relative">
		<select
			{id}
			{multiple}
			value={selected}
			on:change={handleChange}
			class="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pr-10
             pl-4 text-sm
             text-gray-800 transition-colors hover:border-gray-300
             focus:border-blue-500 focus:ring-2
             focus:ring-blue-500/10
             {multiple ? 'min-h-[120px]' : ''}"
		>
			{#if !multiple}
				<option value="">All</option>
			{/if}
			{#each options as option}
				<option value={option.value}>{option.label}</option>
			{/each}
		</select>
		{#if !multiple}
			<ChevronDown
				class="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-gray-400"
			/>
		{/if}
	</div>
</div>
