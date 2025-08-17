<script>
	import { onMount, createEventDispatcher } from 'svelte';
	import { Calendar, MapPin, Plus, X, Check, Route, Clock, AlertCircle } from 'lucide-svelte';

	const dispatch = createEventDispatcher();
	const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

	export let selectedRoutes = []; // Expects format: [{ routeId: string, weekdays: string[] }]
	export let availableRoutes = []; // Expects format: [{ _id: string, name: string }]

	let routeWeekdayAssignments = [];
	let showAddRouteModal = false;
	let newRouteSelection = null;
	let newRouteWeekdays = [];

	function openAddRouteModal() {
		showAddRouteModal = true;
	}

	function closeAddRouteModal() {
		showAddRouteModal = false;
		newRouteSelection = null;
		newRouteWeekdays = [];
	}

	onMount(() => {
		routeWeekdayAssignments = selectedRoutes.map(({ routeId, weekdays }) => ({
			routeId,
			weekdays: weekdays || []
		}));
	});

	$: filteredAvailableRoutes = availableRoutes.filter(
		(route) => !routeWeekdayAssignments.some((assignment) => assignment.routeId === route._id)
	);

	function toggleWeekday(weekday) {
		newRouteWeekdays = newRouteWeekdays.includes(weekday)
			? newRouteWeekdays.filter((w) => w !== weekday)
			: [...newRouteWeekdays, weekday];
	}

	function addRouteWithWeekdays() {
		if (newRouteSelection && newRouteWeekdays.length > 0) {
			routeWeekdayAssignments = [
				...routeWeekdayAssignments,
				{ routeId: newRouteSelection, weekdays: newRouteWeekdays }
			];
			emitChange();
			closeAddRouteModal();
		}
	}

	function removeRouteAssignment(index) {
		routeWeekdayAssignments = routeWeekdayAssignments.filter((_, i) => i !== index);
		emitChange();
	}

	function updateWeekdaysForRoute(routeIndex, weekday) {
		const assignment = routeWeekdayAssignments[routeIndex];
		assignment.weekdays = assignment.weekdays.includes(weekday)
			? assignment.weekdays.filter((w) => w !== weekday)
			: [...assignment.weekdays, weekday];

		routeWeekdayAssignments = [...routeWeekdayAssignments];
		emitChange();
	}

	function emitChange() {
		dispatch('change', {
			assignments: routeWeekdayAssignments.map(({ routeId, weekdays }) => ({
				routeId,
				weekdays
			}))
		});
	}
</script>

<div class="space-y-4 rounded-lg bg-white p-6">
	<div class="flex items-center justify-between">
		<h3 class="flex items-center text-lg font-semibold text-blue-800">
			<Route class="mr-2 h-5 w-5 text-blue-600" />
			DSE Route Assignments
		</h3>
		<button
			type="button"
			on:click={openAddRouteModal}
			class="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 focus:outline-none"
		>
			<Plus class="mr-2 h-4 w-4" />
			Add Route
		</button>
	</div>

	{#if routeWeekdayAssignments.length === 0}
		<div class="rounded-lg border border-blue-100 bg-blue-50 p-10 text-center">
			<MapPin class="mx-auto h-16 w-16 text-blue-300" />
			<p class="mt-4 font-medium text-blue-700">No routes assigned yet</p>
			<p class="mt-2 text-sm text-blue-500">Add routes and assign weekdays for DSE visits</p>
		</div>
	{:else}
		<div class="space-y-4">
			{#each routeWeekdayAssignments as assignment, index (assignment.routeId)}
				<div
					class="rounded-lg border border-blue-100 bg-blue-50 p-5 transition-all hover:shadow-md"
				>
					<div class="flex items-center justify-between">
						<div class="flex items-center font-medium text-blue-800">
							<Route class="mr-2 h-5 w-5 text-blue-600" />
							{availableRoutes.find((r) => r._id === assignment.routeId)?.name || 'Unknown Route'}
						</div>
						<button
							type="button"
							on:click={() => removeRouteAssignment(index)}
							class="rounded-full p-1.5 text-blue-500 transition-colors hover:bg-red-100 hover:text-red-600"
							aria-label="Remove route"
						>
							<X class="h-4 w-4" />
						</button>
					</div>

					<div class="mt-4">
						<p class="mb-3 flex items-center text-sm text-blue-600">
							<Clock class="mr-2 h-4 w-4" />
							Visit days:
						</p>
						<div class="flex flex-wrap gap-2">
							{#each weekdays as weekday}
								<button
									type="button"
									class="flex items-center rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-200 {assignment.weekdays.includes(
										weekday
									)
										? 'bg-blue-200 text-blue-800'
										: 'border border-blue-200 bg-white text-blue-600 hover:bg-blue-50'}"
									on:click={() => updateWeekdaysForRoute(index, weekday)}
								>
									{weekday.substring(0, 3)}
									{#if assignment.weekdays.includes(weekday)}
										<Check class="ml-1 h-3 w-3" />
									{/if}
								</button>
							{/each}
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}

	{#if showAddRouteModal}
		<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
			<div class="m-4 w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
				<div class="mb-6 flex items-center justify-between border-b border-blue-100 pb-4">
					<h3 class="text-lg font-semibold text-blue-800">Add Route with Visit Days</h3>
					<button
						type="button"
						on:click={closeAddRouteModal}
						class="rounded-full p-1.5 text-blue-500 transition-colors hover:bg-red-100 hover:text-red-600"
						aria-label="Close modal"
					>
						<X class="h-5 w-5" />
					</button>
				</div>

				<div class="space-y-5">
					<div>
						<label for="route-select" class="mb-2 block text-sm font-medium text-blue-700">
							Select Route
						</label>
						<div class="relative">
							<div
								class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-blue-500"
							>
								<Route size={18} />
							</div>
							<select
								id="route-select"
								bind:value={newRouteSelection}
								class="w-full appearance-none rounded-lg border border-blue-200 bg-blue-50 py-3 pr-3 pl-10 text-blue-800 placeholder-blue-400 shadow-sm transition-colors duration-200 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200 focus:outline-none"
							>
								<option value={null}>Select a route</option>
								{#each filteredAvailableRoutes as route}
									<option value={route._id}>{route.name}</option>
								{/each}
							</select>
							<div
								class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-blue-500"
							>
								<svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
									<path
										fill-rule="evenodd"
										d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
										clip-rule="evenodd"
									/>
								</svg>
							</div>
						</div>
					</div>

					<div>
						<label class="mb-2 block text-sm font-medium text-blue-700">
							<div class="flex items-center">
								<Calendar class="mr-2 h-4 w-4" />
								Select Visit Days
							</div>
						</label>
						<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
							{#each weekdays as weekday}
								<button
									type="button"
									class="flex items-center justify-center rounded-lg border py-2.5 text-sm font-medium transition-colors duration-200 {newRouteWeekdays.includes(
										weekday
									)
										? 'border-blue-300 bg-blue-200 text-blue-800'
										: 'border-blue-200 bg-white text-blue-600 hover:bg-blue-50'}"
									on:click={() => toggleWeekday(weekday)}
								>
									{weekday.substring(0, 3)}
									{#if newRouteWeekdays.includes(weekday)}
										<Check class="ml-1 h-4 w-4" />
									{/if}
								</button>
							{/each}
						</div>
					</div>

					{#if newRouteSelection && newRouteWeekdays.length === 0}
						<div class="flex items-start rounded-lg bg-blue-50 p-3 text-sm text-blue-600">
							<AlertCircle class="mr-2 h-5 w-5 shrink-0 text-blue-500" />
							<span>Please select at least one visit day for this route</span>
						</div>
					{/if}
				</div>

				<div class="mt-6 flex justify-end gap-3">
					<button
						type="button"
						on:click={closeAddRouteModal}
						class="inline-flex items-center rounded-lg border border-blue-300 bg-white px-4 py-2 text-sm font-medium text-blue-700 transition-colors duration-200 hover:bg-blue-50 focus:ring-2 focus:ring-blue-200 focus:outline-none"
					>
						<X class="mr-2 h-4 w-4" />
						Cancel
					</button>
					<button
						type="button"
						on:click={addRouteWithWeekdays}
						disabled={!newRouteSelection || newRouteWeekdays.length === 0}
						class="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700 focus:ring-2 focus:ring-blue-300 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
					>
						<Plus class="mr-2 h-4 w-4" />
						Add Route
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>
