<script>
	import { createEventDispatcher } from 'svelte';
	import { Calendar, Route, User, AlertCircle, Trash2 } from 'lucide-svelte';

	// Props
	export let mapping = null;
	export let editable = false;
	export let compact = false;
	export let deletable = false; // New prop to control delete functionality

	// Internal state
	const allWeekdays = [
		'Monday',
		'Tuesday',
		'Wednesday',
		'Thursday',
		'Friday',
		'Saturday',
		'Sunday'
	];

	const weekdayShort = {
		Monday: 'Mon',
		Tuesday: 'Tue',
		Wednesday: 'Wed',
		Thursday: 'Thu',
		Friday: 'Fri',
		Saturday: 'Sat',
		Sunday: 'Sun'
	};

	// For editing
	let selectedWeekdays = mapping?.weekdays || [];

	// Event dispatcher
	const dispatch = createEventDispatcher();

	// Toggle weekday selection
	function toggleWeekday(weekday) {
		if (!editable) return;

		if (selectedWeekdays.includes(weekday)) {
			selectedWeekdays = selectedWeekdays.filter((day) => day !== weekday);
		} else {
			selectedWeekdays = [...selectedWeekdays, weekday];
		}

		dispatch('change', {
			...mapping,
			weekdays: selectedWeekdays
		});
	}

	// Delete mapping handler
	function handleDelete() {
		if (!deletable) return;

		dispatch('delete', mapping);
	}

	// Update selected weekdays when mapping changes
	$: if (mapping) {
		selectedWeekdays = mapping.weekdays || [];
	}

	// Format the stl name from the populated object
	$: stlName = mapping?.stl?.username || 'Unknown stl';

	// Format the route name
	$: displayRouteName = mapping?.route?.name || 'Unknown Route';

	// Calculate the percentage of days selected for the progress indicator
	$: selectionPercentage = mapping ? (selectedWeekdays.length / allWeekdays.length) * 100 : 0;
</script>

<div
	class="border-opacity-20 bg-opacity-10 relative overflow-hidden rounded-xl border border-blue-200 bg-gradient-to-br from-white to-white shadow-lg backdrop-blur-md backdrop-saturate-150"
>
	<!-- Glass card container with subtle gradient background -->
	<div class="absolute inset-0 z-0 bg-gradient-to-br from-blue-500/10 to-indigo-500/10"></div>

	<!-- Card content -->
	<div class={`relative z-10 ${compact ? 'p-3' : 'p-4'}`}>
		{#if mapping}
			<!-- Header section -->
			<div class="mb-3">
				{#if !compact}
					<div class="flex items-center justify-between">
						<div class="flex items-center space-x-2">
							<User size={14} class="text-blue-600" />
							<span class="font-semibold text-gray-800">{stlName}</span>
						</div>
						<div class="flex items-center">
							<span
								class="bg-opacity-20 mr-2 rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700"
							>
								{displayRouteName}
							</span>
						</div>
					</div>
				{:else}
					<div class="flex items-center justify-between">
						<div class="flex items-center space-x-1">
							<User size={12} class="text-blue-600" />
							<div class="truncate text-sm font-semibold text-gray-800">
								{stlName}
							</div>
						</div>
						<div class="flex items-center">
							<div class="mr-2 text-xs text-gray-500">
								{displayRouteName}
							</div>
							{#if deletable}
								<button
									type="button"
									class="text-red-500 transition-colors duration-200 hover:text-red-700"
									on:click={handleDelete}
									title="Delete mapping"
								>
									<Trash2 size={14} />
								</button>
							{/if}
						</div>
					</div>
				{/if}

				<!-- Progress indicator -->
				<div class="mt-2 h-1 w-full rounded-full bg-gray-200">
					<div
						class="h-1 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
						style="width: {selectionPercentage}%"
					></div>
				</div>
			</div>

			<!-- Weekday selection -->
			<div class="flex flex-wrap gap-1.5">
				{#each allWeekdays as weekday}
					{@const isSelected = selectedWeekdays.includes(weekday)}
					{@const isWeekend = weekday === 'Saturday' || weekday === 'Sunday'}

					<button
						type="button"
						class={`
                            ${compact ? 'px-2 py-1 text-xs' : 'px-2.5 py-1.5 text-xs'}
                            rounded-lg font-medium transition-all duration-300
                            ${
															isSelected
																? 'bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-md'
																: 'bg-opacity-20 bg-white text-gray-700 backdrop-blur-sm'
														}
                            ${isWeekend && !isSelected ? 'border border-blue-200 text-blue-600' : ''}
                            ${editable ? 'cursor-pointer hover:scale-105 hover:shadow-lg' : ''}
                            ${editable && isSelected ? 'hover:from-blue-600 hover:to-indigo-600' : ''}
                        `}
						on:click={() => toggleWeekday(weekday)}
						disabled={!editable}
					>
						{compact ? weekdayShort[weekday] : weekday}
					</button>
				{/each}
			</div>

			<!-- Status indicator -->
			{#if !compact}
				<div class="mt-3 flex items-center justify-between">
					<div class="flex items-center text-xs text-blue-600">
						<Calendar size={14} class="mr-1" />
						<span>{selectedWeekdays.length} of {allWeekdays.length} days selected</span>
					</div>
					{#if deletable && !compact}
						<button
							type="button"
							class="flex items-center text-xs text-red-500 transition-colors duration-200 hover:text-red-700"
							on:click={handleDelete}
						>
							<Trash2 size={14} class="mr-1" />
							<span>Delete</span>
						</button>
					{/if}
				</div>
			{/if}
		{:else}
			<div class="flex items-center justify-center py-8 text-gray-400">
				<AlertCircle class="mr-2 h-6 w-6 text-blue-300" />
				No mapping data available
			</div>
		{/if}
	</div>

	<!-- Decorative elements -->
	<div
		class="absolute -right-4 -bottom-4 h-16 w-16 rounded-full bg-gradient-to-br from-blue-300 to-indigo-300 opacity-20 blur-md"
	></div>
</div>
