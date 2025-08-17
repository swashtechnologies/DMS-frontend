<script>
	import OutletMap from './OutletMap.svelte';
	import OutletFilter from '../../OutletManagement/components/OutletFilter.svelte';
    import WholesaleOutletFilter from '../../OutletManagement/components/WholesaleOutletFilter.svelte';
	import {
		outletList,
		isOutletLoading,
		paginationData,
		fetchFilteredOutlets
	} from '../viewmodels/OutletMapViewModel';
	import { writable, get } from 'svelte/store';

	// Create reactive writable stores for outlet type and filter parameters
	const isWholesale = writable(false);
	const standardFilterParams = writable({});
	const wholesaleFilterParams = writable({});

	// Handle filter change events from filter components
	const handleFetchFilteredOutlets = async (event) => {
		const currentIsWholesale = get(isWholesale);
		console.log(event.detail);

		// Store filter parameters based on current mode
		if (currentIsWholesale) {
			wholesaleFilterParams.set(event.detail);
		} else {
			standardFilterParams.set(event.detail);
		}

		// Fetch outlets with the current filter
		await fetchFilteredOutlets($isWholesale, {
			...event.detail
		});
	};

	// Function to handle toggle change
	const handleToggleChange = (newValue) => {
		// Set the wholesale state to the new value
		isWholesale.set(newValue);

		// Get the appropriate filter params for the new mode
		const currentParams = newValue ? get(wholesaleFilterParams) : get(standardFilterParams);

		// Only fetch if we have saved filters for this mode
		if (Object.keys(currentParams).length > 0) {
			fetchFilteredOutlets(newValue, {
				...currentParams
			});
		}
	};
</script>

<div class="flex h-full flex-col bg-gray-50 p-4">
	<!-- Toggle Switch Header -->
	<div
		class="mb-6 flex flex-col items-center justify-between rounded-lg bg-white p-4 shadow-sm sm:flex-row"
	>
		<h2 class="mb-3 text-xl font-medium text-gray-800 sm:mb-0">Outlet Map</h2>

		<!-- Improved Toggle Design -->
		<div class="inline-flex rounded-md shadow-sm" role="group">
			<button
				type="button"
				class="rounded-l-lg border border-gray-200 px-4 py-2 text-sm font-medium {!$isWholesale
					? 'bg-blue-600 text-white'
					: 'bg-white text-gray-700 hover:bg-gray-100'} focus:z-10 focus:text-blue-700 focus:ring-2 focus:ring-blue-300"
				on:click={() => handleToggleChange(false)}
			>
				Standard
			</button>
			<button
				type="button"
				class="rounded-r-lg border border-gray-200 px-4 py-2 text-sm font-medium {$isWholesale
					? 'bg-blue-600 text-white'
					: 'bg-white text-gray-700 hover:bg-gray-100'} focus:z-10 focus:text-blue-700 focus:ring-2 focus:ring-blue-300"
				on:click={() => handleToggleChange(true)}
			>
				Wholesale
			</button>
		</div>
	</div>

	<!-- Loading Indicator -->
	{#if $isOutletLoading}
		<div class="flex items-center justify-center py-12">
			<div class="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-blue-500"></div>
		</div>
	{:else}
		<!-- Dynamic Filter Selection -->
		<div class="mb-4 transition-all duration-300 ease-in-out">
			{#if $isWholesale}
				<div class="rounded-lg border-l-4 border-blue-500 bg-white p-4 shadow-sm">
					<WholesaleOutletFilter on:filterChange={handleFetchFilteredOutlets} />
				</div>
			{:else}
				<div class="rounded-lg border-l-4 border-green-500 bg-white p-4 shadow-sm">
					<OutletFilter on:filterChange={handleFetchFilteredOutlets} />
				</div>
			{/if}
		</div>

		<!-- Map Component -->
		<div class="flex-grow overflow-hidden rounded-lg bg-white shadow-sm">
			<OutletMap outlets={$outletList} />
		</div>

		<!-- Pagination Info -->
		{#if $paginationData && $paginationData.totalItems > 0}
			<div
				class="mt-4 flex items-center justify-between rounded-lg bg-white p-3 text-sm text-gray-600 shadow-sm"
			>
				<span
					>Showing <strong
						>{$paginationData.currentPage * $paginationData.pageSize -
							$paginationData.pageSize +
							1}</strong
					>
					to
					<strong
						>{Math.min(
							$paginationData.totalItems,
							$paginationData.currentPage * $paginationData.pageSize
						)}</strong
					>
					of <strong>{$paginationData.totalItems}</strong> outlets</span
				>

				{#if $paginationData.totalPages > 1}
					<div class="flex items-center space-x-1">
						<button
							class="rounded px-3 py-1 hover:bg-gray-100 {$paginationData.currentPage === 1
								? 'cursor-not-allowed text-gray-400'
								: 'text-blue-600'}"
							disabled={$paginationData.currentPage === 1}
						>
							&lt;
						</button>
						<span class="rounded bg-blue-600 px-3 py-1 text-white"
							>{$paginationData.currentPage}</span
						>
						<button
							class="rounded px-3 py-1 hover:bg-gray-100 {$paginationData.currentPage ===
							$paginationData.totalPages
								? 'cursor-not-allowed text-gray-400'
								: 'text-blue-600'}"
							disabled={$paginationData.currentPage === $paginationData.totalPages}
						>
							&gt;
						</button>
					</div>
				{/if}
			</div>
		{/if}
	{/if}
</div>
