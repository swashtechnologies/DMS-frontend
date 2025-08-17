<script>
	import { onMount, onDestroy } from 'svelte';
	import { writable, get } from 'svelte/store';
	import { fetchWithCache } from '$lib/cache';
	import { createSalesTrendKey } from '$lib/cache';
	import Chart from 'chart.js/auto';
	import { format, parseISO } from 'date-fns';

	// Import Lucide icons
	import { AlertCircle, Loader } from 'lucide-svelte';

	// Component props
	export let user = { username: '', role: '', tenantId: '', _id: '' };
	export let timeRange = 'weekly'; // monthly, weekly, semi-annually, yearly

	// Added salesType prop to toggle between wholesale and non-wholesale
	export let salesType = 'non-wholesale'; // 'non-wholesale' or 'wholesale'

	// Stores for component state
	const salesTrendData = writable([]);
	const isLoading = writable(true);
	const hasError = writable(false);

	// Chart references and settings
	let chart;
	let canvas;
	let preview = false;

	// Colors and styles
	const chartColors = {
		sales: {
			primary: 'rgba(45, 85, 255, 1)',
			gradient: ['rgba(45, 85, 255, 0.8)', 'rgba(45, 85, 255, 0.1)']
		},
		revenue: {
			primary: 'rgba(99, 194, 110, 1)',
			gradient: ['rgba(99, 194, 110, 0.8)', 'rgba(99, 194, 110, 0.1)']
		}
	};

	// Format date labels based on time range
	function formatDateLabel(dateString, currentTimeRange) {
		try {
			// Handle backend date formats based on groupBy
			if (currentTimeRange === 'weekly') {
				// For daily format: "2023-04-20"
				return format(parseISO(dateString), 'MMM dd');
			} else if (currentTimeRange === 'monthly') {
				// For weekly format: "2023-W16"
				if (dateString.includes('-W')) {
					const [year, week] = dateString.split('-W');
					// This is an approximation - formatting week numbers properly would require additional logic
					return `Week ${week}, ${year}`;
				}
				return dateString; // Fallback
			} else if (currentTimeRange === 'yearly') {
				// For monthly format: "2023-04"
				return format(parseISO(dateString + '-01'), 'MMM yyyy');
			}
			return dateString;
		} catch (e) {
			console.error('Date formatting error:', e);
			return dateString;
		}
	}

	function formatCurrency(amount) {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'NRS',
			minimumFractionDigits: 0
		}).format(amount);
	}

	function createGradient(ctx, colors) {
		const gradient = ctx.createLinearGradient(0, 0, 0, 400);
		gradient.addColorStop(0, colors[0]);
		gradient.addColorStop(1, colors[1]);
		return gradient;
	}

	// Data fetching - Modified to include salesType parameter
	async function fetchSalesTrendData() {
		isLoading.set(true);
		hasError.set(false);

		try {
			const cacheKey = createSalesTrendKey(
				user.role === 'ADMIN' ? '' : user.tenantId,
				user._id,
				timeRange,
				salesType // Include salesType in cache key
			);

			const endpoint =
				salesType !== 'wholesale' ? '/dashboard/sales-trend' : '/dashboard/wholesale-sales-trend';

			const response = await fetchWithCache(cacheKey, endpoint, {
				period: timeRange
			});

			salesTrendData.set(response);
			preview = false;
		} catch (error) {
			console.error('Error fetching sales trend:', error);
			salesTrendData.set([]);
			hasError.set(true);
			preview = true;
		} finally {
			isLoading.set(false);
		}
	}

	// Ensure data points are properly sorted by date
	function sortDataPoints(data) {
		return [...data].sort((a, b) => {
			// Different sorting depending on format
			if (timeRange === 'weekly') {
				// Simple date string comparison for YYYY-MM-DD
				return a._id.localeCompare(b._id);
			} else if (timeRange === 'monthly') {
				// Week format: YYYY-WXX
				return a._id.localeCompare(b._id);
			} else if (timeRange === 'yearly') {
				// Month format: YYYY-MM
				return a._id.localeCompare(b._id);
			}
			return 0;
		});
	}

	// Generate consistent data series with zeros for missing data points
	function normalizeDataSeries(data, timeRange) {
		if (!data || data.length === 0) return [];

		// Sort the data by date
		const sortedData = sortDataPoints(data);
		return sortedData;
	}

	// Chart initialization and updates
	function initializeChart() {
		if (chart) {
			chart.destroy();
		}

		const ctx = canvas.getContext('2d');
		const data = get(salesTrendData);

		let labels, salesData, revenueData;

		if (data && data.length > 0) {
			// Use actual API data but normalize it first
			const normalizedData = normalizeDataSeries(data, timeRange);

			// Format labels according to time range
			labels = normalizedData.map((item) => formatDateLabel(item._id, timeRange));
			salesData = normalizedData.map((item) => item.totalSales);
			revenueData = normalizedData.map((item) => item.totalRevenue);

			console.log(labels, salesData, revenueData);
		} else {
			// Use preview data
			preview = true;

			// Generate appropriate preview data based on timeRange
			if (timeRange === 'weekly') {
				labels = ['Mar 01', 'Mar 02', 'Mar 03', 'Mar 04', 'Mar 05', 'Mar 06', 'Mar 07'];
			} else if (timeRange === 'monthly') {
				labels = ['Week 1, 2023', 'Week 2, 2023', 'Week 3, 2023', 'Week 4, 2023'];
			} else {
				labels = ['Jan 2023', 'Feb 2023', 'Mar 2023', 'Apr 2023', 'May 2023', 'Jun 2023'];
			}

			// Generate appropriate sample values
			salesData = labels.map(() => Math.floor(Math.random() * 200) + 100);
			revenueData = labels.map(() => Math.floor(Math.random() * 5000) + 2000);
		}

		chart = new Chart(ctx, {
			type: 'line',
			data: {
				labels: labels,
				datasets: [
					{
						label: 'Total Sales',
						data: salesData,
						borderColor: chartColors.sales.primary,
						backgroundColor: createGradient(ctx, chartColors.sales.gradient),
						borderWidth: 2,
						pointRadius: 4,
						pointBackgroundColor: chartColors.sales.primary,
						pointBorderColor: '#fff',
						pointBorderWidth: 2,
						tension: 0.4,
						fill: true,
						yAxisID: 'y'
					},
					{
						label: 'Revenue',
						data: revenueData,
						borderColor: chartColors.revenue.primary,
						backgroundColor: createGradient(ctx, chartColors.revenue.gradient),
						borderWidth: 2,
						pointRadius: 4,
						pointBackgroundColor: chartColors.revenue.primary,
						pointBorderColor: '#fff',
						pointBorderWidth: 2,
						tension: 0.4,
						fill: true,
						yAxisID: 'y1'
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				interaction: {
					mode: 'index',
					intersect: false
				},
				plugins: {
					legend: {
						position: 'top',
						labels: {
							usePointStyle: true,
							padding: 20,
							boxWidth: 6,
							font: {
								family: 'Inter, system-ui, sans-serif',
								size: 13
							}
						}
					},
					tooltip: {
						backgroundColor: 'rgba(255, 255, 255, 0.9)',
						titleColor: '#333',
						bodyColor: '#666',
						bodyFont: {
							family: 'Inter, system-ui, sans-serif'
						},
						borderColor: 'rgba(0, 0, 0, 0.1)',
						borderWidth: 1,
						padding: 12,
						cornerRadius: 8,
						callbacks: {
							label: function (context) {
								let label = context.dataset.label || '';
								if (label) {
									label += ': ';
								}
								if (context.datasetIndex === 1) {
									label += formatCurrency(context.raw);
								} else {
									label += context.raw;
								}
								return label;
							}
						}
					}
				},
				scales: {
					x: {
						grid: {
							display: false
						},
						ticks: {
							font: {
								family: 'Inter, system-ui, sans-serif',
								size: 12
							},
							color: '#666'
						}
					},
					y: {
						position: 'left',
						grid: {
							color: 'rgba(0, 0, 0, 0.05)'
						},
						ticks: {
							font: {
								family: 'Inter, system-ui, sans-serif',
								size: 12
							},
							color: '#666'
						},
						title: {
							display: true,
							text: 'Sales (units)',
							font: {
								family: 'Inter, system-ui, sans-serif',
								size: 13,
								weight: '500'
							},
							color: '#333'
						}
					},
					y1: {
						position: 'right',
						grid: {
							display: false
						},
						ticks: {
							font: {
								family: 'Inter, system-ui, sans-serif',
								size: 12
							},
							color: '#666',
							callback: function (value) {
								return formatCurrency(value).replace('.00', '');
							}
						},
						title: {
							display: true,
							text: 'Revenue',
							font: {
								family: 'Inter, system-ui, sans-serif',
								size: 13,
								weight: '500'
							},
							color: '#333'
						}
					}
				}
			}
		});
	}

	// Handle time range changes
	async function handleTimeRangeChange(newRange) {
		timeRange = newRange;
		await fetchSalesTrendData();
		initializeChart();
	}

	// Added: Handle sales type changes
	async function handleSalesTypeChange(newType) {
		salesType = newType;
		await fetchSalesTrendData();
		initializeChart();
	}

	// Component lifecycle
	onMount(async () => {
		await fetchSalesTrendData();
		initializeChart();
	});

	onDestroy(() => {
		if (chart) {
			chart.destroy();
		}
	});

	// Subscribe to data changes to update chart
	const unsubscribe = salesTrendData.subscribe(() => {
		if (canvas && canvas.getContext) {
			initializeChart();
		}
	});

	onDestroy(() => {
		unsubscribe();
	});
</script>

<div class="flex h-full flex-col rounded-xl bg-white p-6 font-sans shadow-lg">
	<div class="mb-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
		<h2 class="m-0 text-lg font-semibold text-gray-900">Sales Performance</h2>

		<div class="chart-controls flex flex-col gap-3 sm:flex-row">
			<!-- Added: Sales Type Toggle -->
			<div class="flex overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
				<button
					class="{salesType === 'non-wholesale'
						? 'bg-blue-600 text-white'
						: 'bg-transparent text-gray-500 hover:bg-gray-200'} 
					px-4 py-2 text-sm font-medium transition-all duration-200"
					on:click={() => handleSalesTypeChange('non-wholesale')}
				>
					Non-Wholesale
				</button>
				<button
					class="{salesType === 'wholesale'
						? 'bg-blue-600 text-white'
						: 'bg-transparent text-gray-500 hover:bg-gray-200'} 
					px-4 py-2 text-sm font-medium transition-all duration-200"
					on:click={() => handleSalesTypeChange('wholesale')}
				>
					Wholesale
				</button>
			</div>

			<!-- Time Range Toggle -->
			<div class="flex overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
				<button
					class="{timeRange === 'monthly'
						? 'bg-blue-600 text-white'
						: 'bg-transparent text-gray-500 hover:bg-gray-200'} 
					px-4 py-2 text-sm font-medium transition-all duration-200"
					on:click={() => handleTimeRangeChange('monthly')}
				>
					Monthly
				</button>
				<button
					class="{timeRange === 'weekly'
						? 'bg-blue-600 text-white'
						: 'bg-transparent text-gray-500 hover:bg-gray-200'} 
					px-4 py-2 text-sm font-medium transition-all duration-200"
					on:click={() => handleTimeRangeChange('weekly')}
				>
					Weekly
				</button>
				<button
					class="{timeRange === 'yearly'
						? 'bg-blue-600 text-white'
						: 'bg-transparent text-gray-500 hover:bg-gray-200'} 
					px-4 py-2 text-sm font-medium transition-all duration-200"
					on:click={() => handleTimeRangeChange('yearly')}
				>
					Yearly
				</button>
			</div>
		</div>
	</div>

	{#if preview}
		<div class="mb-4 flex items-center rounded-md bg-gray-50 p-2 px-3">
			<AlertCircle class="mr-2 text-gray-500" size={16} />
			<span class="text-sm text-gray-500">
				Showing preview data as no {salesType} sales data is available
			</span>
		</div>
	{/if}

	{#if $isLoading}
		<div class="flex h-52 flex-col items-center justify-center p-10 text-center text-gray-500">
			<Loader class="mb-3 h-6 w-6 animate-spin text-blue-600" />
			<span>Loading {salesType} sales data...</span>
		</div>
	{:else if $hasError}
		<div class="flex h-52 flex-col items-center justify-center p-10 text-center text-gray-500">
			<AlertCircle class="mb-3 text-red-500" size={24} />
			<span>Failed to load {salesType} sales trend data</span>
		</div>
	{:else}
		<div class="relative min-h-[300px] flex-grow">
			<canvas bind:this={canvas}></canvas>
		</div>

		{#if !preview && $salesTrendData.length > 0}
			{@const latestData = $salesTrendData[$salesTrendData.length - 1]}
			<div class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
				<div class="flex-1 rounded-lg bg-gray-50 p-4">
					<div class="mb-1.5 text-xs text-gray-500">Latest {salesType} Sales</div>
					<div class="text-lg font-semibold text-gray-900">{latestData.totalSales} units</div>
				</div>

				<div class="flex-1 rounded-lg bg-gray-50 p-4">
					<div class="mb-1.5 text-xs text-gray-500">Latest {salesType} Revenue</div>
					<div class="text-lg font-semibold text-gray-900">
						{formatCurrency(latestData.totalRevenue)}
					</div>
				</div>
			</div>
		{/if}
	{/if}
</div>
