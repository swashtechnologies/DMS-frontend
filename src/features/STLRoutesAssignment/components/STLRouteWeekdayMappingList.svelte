<script>
	import { createEventDispatcher } from 'svelte';
	import STLRouteWeekdayMapping from './STLRouteWeekdayMapping.svelte';
	import ExcelSTLRouteAssignmentMappingExport from './ExcelSTLRouteAssignmentMappingExport.svelte';
	import { Frown, Loader } from 'lucide-svelte';
	//import ExcelstlRouteAssignmentMappingExport from './ExcelstlRouteAssignmentMappingExport.svelte';
	import {
		handleUpdateSTLRouteWeekdayMapping,
		handleCreateSTLRouteWeekdayMapping,
		handleDeleteSTLRouteWeekdayMapping
	} from '../viewmodels/STLRouteWeekdayMappingViewmodel';
	// Props with documentation
	/** Array of route-weekday mappings */
	export let mappings = [];
	/** Whether mappings can be edited */
	export let editable = true;
	/** Display in compact mode */
	export let compact = false;
	/** Loading state indicator */
	export let loading = false;
	/** Grouping strategy: 'none', 'stl', or 'route' */
	export let groupBy = 'stl';

	// Internal state
	let filteredMappings = [...mappings];
	let groupedMappings = {};
	let selectedMappings = new Set();

	// Event dispatcher for parent component communication
	const dispatch = createEventDispatcher();

	/**
	 * Handles mapping changes from child components
	 * @param {CustomEvent} event - The change event from RouteWeekdayMapping
	 */
	function handleMappingChange(event) {
		const updatedMapping = event.detail;
		handleUpdateSTLRouteWeekdayMapping({
			_id: updatedMapping._id,
			weekdays: updatedMapping.weekdays
		});
	}

	function handleMappingDelete(event) {
		const mapping = event.detail;
		handleDeleteSTLRouteWeekdayMapping(mapping);
	}

	/**
	 * Toggles selection of a mapping for export
	 * @param {string} mappingId - The ID of the mapping to toggle
	 */
	function toggleSelection(mappingId) {
		if (selectedMappings.has(mappingId)) {
			selectedMappings.delete(mappingId);
		} else {
			selectedMappings.add(mappingId);
		}
		selectedMappings = selectedMappings; // Trigger reactivity
	}

	/**
	 * Selects or deselects all mappings in a group
	 * @param {string} groupId - The ID of the group
	 * @param {boolean} select - Whether to select or deselect
	 */
	function toggleGroupSelection(groupId, select) {
		const group = groupedMappings[groupId];
		if (!group) return;

		group.items.forEach((mapping) => {
			if (select) {
				selectedMappings.add(mapping._id);
			} else {
				selectedMappings.delete(mapping._id);
			}
		});
		selectedMappings = selectedMappings; // Trigger reactivity
	}

	/**
	 * Gets the selected mappings data for export
	 * @returns {Array} Selected mappings
	 */
	function getSelectedMappings() {
		return filteredMappings.filter((mapping) => selectedMappings.has(mapping._id));
	}

	// Reactive setup to update filteredMappings whenever mappings changes
	$: filteredMappings = [...mappings];

	// Reactive grouping based on groupBy property
	$: {
		if (groupBy === 'stl') {
			groupedMappings = groupMappingsBy(
				filteredMappings,
				(mapping) => mapping.stl?._id || 'unknown',
				(mapping) => mapping.stl?.username || 'Unknown stl'
			);
		} else if (groupBy === 'route') {
			groupedMappings = groupMappingsBy(
				filteredMappings,
				(mapping) => mapping.route?._id || 'unknown',
				(mapping) => mapping.route?.name || 'Unknown Route'
			);
		} else {
			// No grouping
			groupedMappings = {
				all: {
					title: '',
					items: filteredMappings
				}
			};
		}
	}

	/**
	 * Helper function to group mappings by a key
	 * @param {Array} items - The items to group
	 * @param {Function} keyFn - Function that returns the group key
	 * @param {Function} titleFn - Function that returns the group title
	 * @returns {Object} Grouped mappings
	 */
	function groupMappingsBy(items, keyFn, titleFn) {
		return items.reduce((acc, item) => {
			const key = keyFn(item);
			const title = titleFn(item);

			if (!acc[key]) {
				acc[key] = {
					title,
					items: []
				};
			}

			acc[key].items.push(item);
			return acc;
		}, {});
	}
</script>

<!-- Page wrapper with subtle background -->
<div class="relative w-full">
	<!-- Background decorative elements -->
	<div class="fixed inset-0 -z-10 bg-gradient-to-br from-purple-50 to-blue-50"></div>
	<div
		class="fixed top-0 right-0 -z-10 h-96 w-96 rounded-full bg-purple-200 opacity-20 blur-3xl"
	></div>
	<div
		class="fixed bottom-0 left-0 -z-10 h-96 w-96 rounded-full bg-blue-200 opacity-20 blur-3xl"
	></div>

	<!-- Excel Export component -->
	<div class="mb-4 flex justify-end">
		<ExcelSTLRouteAssignmentMappingExport
			mappings={getSelectedMappings()}
			disabled={selectedMappings.size === 0}
		/>
	</div>

	<!-- Content container -->
	<div class="relative z-0">
		{#if loading}
			<div class="flex flex-col items-center justify-center py-16">
				<!-- Glass morphism loading card -->
				<div
					class="border-opacity-30 bg-opacity-20 relative overflow-hidden rounded-xl border border-white bg-white p-8 backdrop-blur-lg"
				>
					<div class="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5"></div>
					<div class="relative z-10 flex flex-col items-center">
						<!-- Loader with lucide icon -->
						<Loader class="h-12 w-12 animate-spin text-purple-500" />
						<p class="mt-4 font-medium text-gray-600">Loading route mappings...</p>
					</div>
				</div>
			</div>
		{:else if filteredMappings.length === 0}
			<!-- Empty state with glass morphism -->
			<div
				class="border-opacity-30 bg-opacity-20 rounded-xl border border-white bg-white p-8 text-center shadow-lg backdrop-blur-lg"
			>
				<div
					class="bg-opacity-50 mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-100"
				>
					<Frown class="h-8 w-8 text-purple-500" />
				</div>
				<h3 class="mt-4 text-lg font-semibold text-gray-700">No Route Mappings Found</h3>
				<p class="mt-2 text-gray-600">No route mappings are currently available</p>
			</div>
		{:else}
			<div class="space-y-6">
				{#each Object.entries(groupedMappings) as [groupId, group]}
					<!-- Group container with glass morphism -->
					<div class="group-container bg-opacity-20 rounded-xl p-4 shadow-lg backdrop-blur-lg">
						{#if group.title}
							<div class="group mb-3 flex items-center">
								<!-- Group header with glass effect and selection controls -->
								<div
									class="bg-opacity-30 relative flex items-center overflow-hidden rounded-lg bg-white px-4 py-2 shadow-sm backdrop-blur-md"
								>
									<div
										class="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-blue-500/10"
									></div>
									<label class="relative z-10 mr-3 flex items-center">
										<input
											type="checkbox"
											class="form-checkbox h-4 w-4 rounded text-purple-600"
											on:change={(e) => toggleGroupSelection(groupId, e.target.checked)}
										/>
									</label>
									<h3 class="relative z-10 flex items-center text-lg font-medium text-gray-800">
										<span
											class="mr-2 inline-block h-2 w-2 rounded-full bg-gradient-to-r from-purple-500 to-blue-500"
										></span>
										{group.title}
										<span class="ml-2 text-sm text-gray-500">({group.items.length})</span>
									</h3>
								</div>

								<!-- Line connecting to content -->
								<div
									class="ml-2 h-px flex-grow bg-gradient-to-r from-purple-200 to-transparent"
								></div>
							</div>
						{/if}

						<!-- Grid of mapping cards -->
						<div
							class={`
                            grid gap-4
                            ${groupBy !== 'none' ? 'bg-opacity-10 border-opacity-20 rounded-xl border border-white bg-white p-4 backdrop-blur-sm' : ''}
                            sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-${compact ? '4' : '3'}
                        `}
						>
							{#each group.items as mapping (mapping._id)}
								<div
									class="transform transition-all duration-300 hover:-translate-y-1 hover:scale-102"
								>
									<div class="relative">
										<!-- Selection checkbox -->
										<div class="absolute top-2 right-2 z-10">
											<label class="flex items-center">
												<input
													type="checkbox"
													class="form-checkbox h-4 w-4 rounded text-purple-600"
													checked={selectedMappings.has(mapping._id)}
													on:change={() => toggleSelection(mapping._id)}
												/>
											</label>
										</div>
										<STLRouteWeekdayMapping
											{mapping}
											{editable}
											{compact}
											deletable={true}
											on:change={handleMappingChange}
											on:delete={handleMappingDelete}
										/>
									</div>
								</div>
							{/each}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	/* Subtle hover effect for cards */
	:global(.hover\:scale-102:hover) {
		transform: scale(1.02);
	}

	/* Ensure content containers have proper spacing */
	.group-container:not(:last-child) {
		margin-bottom: 1.5rem;
	}

	/* Custom animation for the loading spinner */
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.animate-spin {
		animation: spin 1.5s linear infinite;
	}

	/* Enhance the visual hierarchy with spacing */
	.space-y-6 > * + * {
		margin-top: 1.5rem;
	}
</style>
