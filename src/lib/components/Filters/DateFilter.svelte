<script>
	export let label = '';
	export let field = '';
	export let filterStore;
	export let type = 'single'; // 'single' or 'range'

	let startDate = '';
	let endDate = '';

	function handleDateChange() {
		if (type === 'range') {
			if (startDate && endDate) {
				filterStore.updateFilter(
					field,
					{ start: startDate, end: endDate },
					`${label}: ${startDate} to ${endDate}`
				);
			}
		} else {
			if (startDate) {
				filterStore.updateFilter(field, startDate, `${label}: ${startDate}`);
			}
		}
	}
</script>

<div class="flex flex-col gap-2">
	<label class="text-sm font-medium text-gray-700">
		{label}
	</label>
	<div class="flex gap-2">
		<input
			type="date"
			bind:value={startDate}
			on:change={handleDateChange}
			class="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm
             transition-colors hover:border-gray-300 focus:border-blue-500
             focus:ring-2 focus:ring-blue-500/10"
		/>
		{#if type === 'range'}
			<input
				type="date"
				bind:value={endDate}
				on:change={handleDateChange}
				class="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm
               transition-colors hover:border-gray-300 focus:border-blue-500
               focus:ring-2 focus:ring-blue-500/10"
			/>
		{/if}
	</div>
</div>
