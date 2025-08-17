<script>
	import { writable, get } from 'svelte/store';
	import {
		personnelList,
		isPersonnelListLoading,
		paginationData,
		fetchFilteredPersonnels
	} from '../viewmodels/PersonnelMapViewModel';
	import PersonnelMap from './PersonnelMap.svelte';
	import PersonnelMapFilter from './PersonnelMapFilter.svelte';
	import PersonnelMapWholesaleFilter from './PersonnelMapWholesaleFilter.svelte';

	const isWholesale = writable(false);
	const standardFilterParams = writable({});
	const wholesaleFilterParams = writable({});

	// Handle filter change events from filter components
	const handleFetchFilteredPersonnels = async (event) => {
		const currentIsWholesale = get(isWholesale);
		console.log(event.detail);

		// Store filter parameters based on current mode
		if (currentIsWholesale) {
			wholesaleFilterParams.set(event.detail);
		} else {
			standardFilterParams.set(event.detail);
		}

		// Fetch Personnels with the current filter
		await fetchFilteredPersonnels($isWholesale, { ...event.detail });
		console.log(event.detail);
	};

	// Function to handle toggle change
	const handleToggleChange = (newValue) => {
		// Set the wholesale state to the new value
		isWholesale.set(newValue);

		// Get the appropriate filter params for the new mode
		const currentParams = newValue ? get(wholesaleFilterParams) : get(standardFilterParams);

		// Only fetch if we have saved filters for this mode
		if (Object.keys(currentParams).length > 0) {
			fetchFilteredPersonnels(newValue, {
				...currentParams
			});
		}
	};
</script>

<div class="flex h-full flex-col bg-gray-100 p-6">
	<!-- Header Section -->
	<div class="mb-6 flex flex-row items-center justify-between">
		<h1 class="text-2xl font-semibold text-gray-800">Personnel Map</h1>

		<!-- Toggle Button Group -->
		<div class="inline-flex rounded-md shadow-md" role="group">
			<button
				type="button"
				class="rounded-l-lg border border-gray-200 px-5 py-2.5 text-sm font-medium transition-all duration-200 {!$isWholesale
					? 'bg-blue-600 text-white'
					: 'bg-white text-gray-700 hover:bg-gray-50'} focus:ring-2 focus:ring-blue-300 focus:outline-none"
				on:click={() => handleToggleChange(false)}
			>
				Standard
			</button>
			<button
				type="button"
				class="rounded-r-lg border border-gray-200 px-5 py-2.5 text-sm font-medium transition-all duration-200 {$isWholesale
					? 'bg-blue-600 text-white'
					: 'bg-white text-gray-700 hover:bg-gray-50'} focus:ring-2 focus:ring-blue-300 focus:outline-none"
				on:click={() => handleToggleChange(true)}
			>
				Wholesale
			</button>
		</div>
	</div>

	<!-- Changed from lg:flex-row to flex-col to always display in column layout -->
	<div class="flex flex-col space-y-6">
		<!-- Filter Panel - Changed width to full width -->
		<div class="w-full">
			<div class="rounded-lg bg-white p-5 shadow-md transition-all duration-300 ease-in-out">
				<h2 class="mb-4 border-b pb-3 text-lg font-medium text-gray-800">
					{$isWholesale ? 'Wholesale' : 'Standard'} Filters
				</h2>
				{#if $isWholesale}
					<div class="border-l-4 border-blue-500 pl-3">
						<PersonnelMapWholesaleFilter on:filterChange={handleFetchFilteredPersonnels} />
					</div>
				{:else}
					<div class="border-l-4 border-green-500 pl-3">
						<PersonnelMapFilter on:filterChange={handleFetchFilteredPersonnels} />
					</div>
				{/if}
			</div>
		</div>

		<!-- Map Component - Changed width to full width -->
		<div class="w-full">
			<div class="h-full min-h-[500px] rounded-lg bg-white p-2 shadow-md">
				<PersonnelMap
					users={$personnelList}
					on:requestLocationUpdates={() => {
						const wholesaleFilters = get(wholesaleFilterParams);
						const standardFilters = get(standardFilterParams);

						const hasFilters = (filters) => {
							return Object.values(filters).some(
								(value) =>
									value !== null &&
									value !== undefined &&
									value !== '' &&
									!(Array.isArray(value) && value.length === 0)
							);
						};

						if ($isWholesale) {
							if (hasFilters(wholesaleFilters)) {
								fetchFilteredPersonnels(true, { ...wholesaleFilters });
							}
						} else {
							if (hasFilters(standardFilters)) {
								fetchFilteredPersonnels(false, { ...standardFilters });
							}
						}
					}}
				/>
			</div>
		</div>
	</div>
</div>
