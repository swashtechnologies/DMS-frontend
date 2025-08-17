<script>
	export let label = '';
	export let field = '';
	export let min = 0;
	export let max = 100;
	export let step = 1;
	export let filterStore;
	export let unit = '';

	let value = min;
	let displayValue = value;

	function handleInput(event) {
		value = event.target.value;
		displayValue = value;
		filterStore.updateFilter(field, value, `${label}: ${value}${unit}`);
	}
</script>

<div class="flex flex-col gap-2">
	<label class="text-sm font-medium text-gray-700">
		{label}
	</label>
	<div class="flex items-center gap-4">
		<input
			type="range"
			{min}
			{max}
			{step}
			{value}
			on:input={handleInput}
			class="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-gray-200
             accent-blue-500"
		/>
		<span class="min-w-[4rem] text-right text-sm text-gray-600">
			{displayValue}{unit}
		</span>
	</div>
</div>
