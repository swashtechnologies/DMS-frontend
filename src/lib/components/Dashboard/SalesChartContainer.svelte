<script>
	import { writable } from 'svelte/store';
	import SalesChartLine from './SalesChartLine.svelte'; // Original line chart component
	import SalesChartBar from './SalesChartBar.svelte'; // New bar chart component

	// Component props
	export let user = { username: '', role: '', tenantId: '', _id: '' };
	export let timeRange = 'weekly';
	export let salesType = 'non-wholesale';

	// Store for chart type
	const chartType = writable('line');

	function handleChartTypeChange(newType) {
		chartType.set(newType);
	}
</script>

<div class="w-full">
	<div class="mb-4 flex justify-end">
		<div class="flex overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
			<button
				class="{$chartType === 'line'
					? 'bg-blue-600 text-white'
					: 'bg-transparent text-gray-500 hover:bg-gray-200'} 
				px-4 py-2 text-sm font-medium transition-all duration-200"
				on:click={() => handleChartTypeChange('line')}
			>
				Line Chart
			</button>
			<button
				class="{$chartType === 'bar'
					? 'bg-blue-600 text-white'
					: 'bg-transparent text-gray-500 hover:bg-gray-200'} 
				px-4 py-2 text-sm font-medium transition-all duration-200"
				on:click={() => handleChartTypeChange('bar')}
			>
				Bar Chart
			</button>
		</div>
	</div>

	{#if $chartType === 'line'}
		<SalesChartLine {user} {timeRange} {salesType} />
	{:else}
		<SalesChartBar {user} {timeRange} {salesType} />
	{/if}
</div>
