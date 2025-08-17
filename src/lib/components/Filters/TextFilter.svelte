<script>
	import { Search } from 'lucide-svelte';
	export let id = '';
	export let label = '';
	export let field = '';
	export let placeholder = '';
	export let filterStore;

	let value = '';

	function handleInput(event) {
		value = event.target.value;
		filterStore.updateFilter(field, value);
	}
</script>

<div class="flex flex-col gap-2">
	<label for={field} class="text-sm font-medium text-gray-700">
		{label}
	</label>
	<div class="relative">
		<input
			type="text"
			{id}
			{placeholder}
			{value}
			on:input={handleInput}
			class="w-full rounded-lg border border-gray-200 bg-white py-2.5 pr-4 pl-10
             text-sm text-gray-800 placeholder-gray-400
             transition-colors hover:border-gray-300 focus:border-blue-500
             focus:ring-2 focus:ring-blue-500/10"
		/>
		<Search class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
	</div>
</div>
