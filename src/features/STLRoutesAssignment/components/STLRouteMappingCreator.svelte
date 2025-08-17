<script>
	import { createEventDispatcher, onMount } from 'svelte';
	import { writable, derived } from 'svelte/store';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import {
		stlRoutes,
		stlListForStlRouteWeekdayMapping,
		fetchTenantsForSTLRouteWeekdayMapping,
		fetchStlForSTLRouteWeekdayMapping,
		fetchRoutesForSTLRouteWeekdayMapping,
		tenantsListForStlRouteWeekdayMapping
	} from '../viewmodels/STLRouteWeekdayMappingViewmodel';

	// Import Lucide icons
	import { Save, X, RotateCcw, Loader2, Building, Users, User } from 'lucide-svelte';
	import STLRouteAssignment from './STLRouteAssignment.svelte';

	const dispatch = createEventDispatcher();
	const formData = writable({
		tenantId: $userStore.tenantId,
		stlId: '',
		mappings: []
	});

	export let saving = false;

	const allWeekdays = [
		'Monday',
		'Tuesday',
		'Wednesday',
		'Thursday',
		'Friday',
		'Saturday',
		'Sunday'
	];

	let routesWithWeekdays = writable([]);
	let selectedWeekdays = writable([]);

	onMount(() => {
		if ($userStore.role === 'ADMIN') fetchTenantsForSTLRouteWeekdayMapping();
	});

	// Fetch stl List when tenantId changes
	derived(formData, ($formData) => $formData.tenantId).subscribe((tenantId) => {
		if (tenantId) fetchStlForSTLRouteWeekdayMapping(tenantId);
	});

	// Update routes when STL changes
	derived(formData, ($formData) => $formData.stlId).subscribe(async (stlId) => {
		if (stlId) {
			const STL = $stlListForStlRouteWeekdayMapping.find((d) => d._id === stlId);
			if (STL) {
				console.log(STL.territoryIds);
				await fetchRoutesForSTLRouteWeekdayMapping(STL.territoryIds.map((territoryId) => territoryId._id));
			}
		}
	});

	// Update validation
	const isValid = derived(formData, ($formData) =>
		$formData.mappings.some((mapping) => mapping.weekdays.length > 0)
	);

	function handleClose() {
		dispatch('cancel');
	}

	function handleSubmit() {
		if (!$isValid) return;

		dispatch('save', {
			tenantId: $formData.tenantId,
			stlId: $formData.stlId,
			routeMappings: $formData.mappings.map((mapping) => ({
				routeId: mapping.routeId,
				weekdays: mapping.weekdays
			}))
		});
	}

	function toggleWeekday(routeId, weekday) {
		routesWithWeekdays.update((rw) => {
			return rw.map((route) =>
				route.routeId === routeId
					? {
							...route,
							weekdays: route.weekdays.includes(weekday)
								? route.weekdays.filter((w) => w !== weekday)
								: [...route.weekdays, weekday]
						}
					: route
			);
		});
	}

	function applyWeekdaysToAll() {
		selectedWeekdays.subscribe((weekdays) => {
			if (weekdays.length > 0) {
				routesWithWeekdays.update((rw) =>
					rw.map((route) => ({ ...route, weekdays: [...weekdays] }))
				);
			}
		});
	}

	function resetForm() {
		formData.set({
			tenantId: $userStore.tenantId,
			stlId: '',
			mappings: []
		});
		routesWithWeekdays.set([]);
	}
</script>

<div class="rounded-xl border border-blue-100 bg-white p-8 shadow-lg">
	<div class="mb-8 flex items-center justify-between border-b border-blue-100 pb-4">
		<h2 class="text-2xl font-bold text-blue-800">Create Route Mappings</h2>
	</div>

	<form on:submit|preventDefault={handleSubmit} class="space-y-6">
		<!-- Tenant Selection (if needed) -->
		{#if $tenantsListForStlRouteWeekdayMapping && $tenantsListForStlRouteWeekdayMapping.length > 0 && $userStore.role === 'ADMIN'}
			<div class="relative">
				<label for="tenant-select" class="mb-2 block text-sm font-medium text-blue-700">
					Tenant
				</label>
				<div class="relative">
					<div
						class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-blue-500"
					>
						<Building size={18} />
					</div>
					<select
						id="tenant-select"
						bind:value={$formData.tenantId}
						class="w-full appearance-none rounded-lg border border-blue-200 bg-blue-50 py-3 pr-3 pl-10 text-blue-800 placeholder-blue-400 shadow-sm transition-colors duration-200 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200 focus:outline-none disabled:bg-gray-100 disabled:text-gray-500"
						disabled={saving}
					>
						<option value="" selected disabled>Select Tenant</option>
						{#each $tenantsListForStlRouteWeekdayMapping as tenant}
							<option value={tenant._id}>
								{tenant.name}
							</option>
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
		{/if}

		<!-- STL Selection -->
		<div class="relative">
			<label for="STL-select" class="mb-2 block text-sm font-medium text-blue-700">
				Sales Executive
			</label>
			<div class="relative">
				<div
					class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-blue-500"
				>
					<User size={18} />
				</div>
				<select
					id="STL-select"
					bind:value={$formData.stlId}
					class="w-full appearance-none rounded-lg border border-blue-200 bg-blue-50 py-3 pr-3 pl-10 text-blue-800 placeholder-blue-400 shadow-sm transition-colors duration-200 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200 focus:outline-none disabled:bg-gray-100 disabled:text-gray-500"
					disabled={saving}
				>
					<option value="" selected disabled>Select STL</option>
					{#each $stlListForStlRouteWeekdayMapping as STL}
						<option value={STL._id}>
							{STL.username}
						</option>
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

		<div class="rounded-lg border border-blue-100 bg-blue-50 p-6">
			<STLRouteAssignment
				bind:selectedRoutes={$formData.mappings}
				availableRoutes={$stlRoutes}
				on:change={(e) => {
					$formData.mappings = e.detail.assignments;
				}}
			/>
		</div>

		<!-- Action Buttons -->
		<div class="mt-8 flex justify-end gap-4 border-t border-blue-100 pt-6">
			<button
				type="button"
				class="inline-flex items-center rounded-lg bg-red-600 px-5 py-2.5 text-center text-sm font-medium text-white transition-colors duration-200 hover:bg-red-700 focus:ring-4 focus:ring-red-300 focus:outline-none disabled:opacity-70"
				on:click={handleClose}
			>
				<X size={18} class="mr-2" />
				Close
			</button>
			<button
				type="button"
				class="inline-flex items-center rounded-lg border border-blue-300 bg-white px-5 py-2.5 text-center text-sm font-medium text-blue-700 transition-colors duration-200 hover:bg-blue-50 focus:ring-4 focus:ring-blue-200 focus:outline-none disabled:opacity-70"
				on:click={resetForm}
				disabled={saving}
			>
				<RotateCcw size={18} class="mr-2" />
				Reset
			</button>

			<button
				type="submit"
				class={`
					inline-flex items-center rounded-lg px-5 py-2.5 text-center text-sm font-medium text-white transition-colors duration-200 
					${$isValid ? 'bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300' : 'cursor-not-allowed bg-blue-300'}
					focus:outline-none disabled:opacity-70
				`}
				disabled={!$isValid || saving}
			>
				{#if saving}
					<Loader2 size={18} class="mr-2 animate-spin" />
					Creating...
				{:else}
					<Save size={18} class="mr-2" />
					Create Mappings
				{/if}
			</button>
		</div>
	</form>
</div>
