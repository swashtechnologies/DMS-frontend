<script>
	export let label = '';
	export let field = '';
	export let options = [];
	export let filterStore;

	let selected = new Set();

	function handleChange(value, optionLabel) {
		if (selected.has(value)) {
			selected.delete(value);
		} else {
			selected.add(value);
		}

		const selectedArray = Array.from(selected);
		if (selectedArray.length > 0) {
			filterStore.updateFilter(field, selectedArray, `${label}: ${selectedArray.length} selected`);
		} else {
			filterStore.removeFilter(field);
		}
	}
</script>

<div class="flex flex-col gap-2">
	<label class="text-sm font-medium text-gray-700">
		{label}
	</label>
	<div class="flex flex-col gap-2">
		{#each options as option}
			<label class="flex cursor-pointer items-center gap-2">
				<input
					type="checkbox"
					checked={selected.has(option.value)}
					on:change={() => handleChange(option.value, option.label)}
					class="h-4 w-4 rounded border-gray-300 text-blue-500
                 focus:ring-blue-500"
				/>
				<span class="text-sm text-gray-700">{option.label}</span>
			</label>
		{/each}
	</div>
</div>
