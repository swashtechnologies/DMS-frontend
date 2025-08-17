<script>
	import { fade, slide } from 'svelte/transition';
	import { onMount } from 'svelte';
	import { Building, Filter, Search, X, XCircle, ChevronLeft, ChevronRight } from 'lucide-svelte';
	import FilterWrapper from '$lib/components/Filters/FilterWrapper.svelte';
	import SearchableSelectField from '$lib/components/Form/SearchableSelectField.svelte';
	import RouteMappingCreator from './RouteMappingCreator.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import RouteWeekdayMappingList from './RouteWeekdayMappingList.svelte';
	import RouteWeekdayMappingFilter from './RouteWeekdayMappingFilter.svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { writable, get } from 'svelte/store';
	import Modal from '$lib/components/Modal.svelte';
	import {
		dses,
		dseRoutes,
		paginationData,
		isDSERouteWeekdayMappingLoading,
		fetchDSERouteWeekdayMappings,
		modalStatus,
		dseRouteWeekdayMappings,
		handleCreateDSERouteWeekdayMapping,
		handleUpdateDSERouteWeekdayMapping
	} from '../viewmodels/RoutesAssignmentManagerViewModel';

	import {
		updateModalStatus,
		fetchTenantsForDSERouteWeekdayMapping,
		fetchDistributorsForDSERouteWeekdayMapping,
		fetchDsesForDSERouteWeekdayMapping
	} from '../viewmodels/RoutesAssignmentManagerViewModel';
	import { handleListSTLRouteWeekdayMapping } from '../../STLRoutesAssignment/viewmodels/STLRouteWeekdayMappingViewmodel';

	const filters = writable({});

	// Handle filter changes more efficiently
	function handleFilterChange(event) {
		const newFilters = { ...$filters, ...event.detail };
		console.log(newFilters);
		filters.set(newFilters);

		fetchDSERouteWeekdayMappings(newFilters);
	}

	// Initialize tenants on mount
	onMount(async () => {
		fetchDSERouteWeekdayMappings({});
	});
</script>

{#if !$modalStatus.create && !$modalStatus.update && !$modalStatus.delete}
	<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
		<!-- Attractive Header -->
		<div class="mb-8 text-center">
			<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
				DSE Routes Weekday Mapping
			</h1>
			<p class="mx-auto max-w-3xl text-xl text-gray-600">
				Manage your route-weekday mappings for DSE
			</p>
		</div>

		<!-- Create Route Weekday Mapping Button -->
		{#if $userStore.role === 'ADMIN' || $userStore.role === 'NSM'}
			<div class="mb-6 flex justify-center">
				<button
					on:click={() => updateModalStatus('create', true)}
					class="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 text-lg font-semibold text-white shadow-lg transition-all hover:scale-105 hover:from-blue-600 hover:to-indigo-700 focus:outline-none"
				>
					+ Create New Route-Weekday Mapping
				</button>
			</div>
		{/if}

		<!-- Filter Section with Modern Design -->
		<div class="mb-6" transition:slide>
			<RouteWeekdayMappingFilter on:filterChange={handleFilterChange} />
		</div>

		<RouteWeekdayMappingList mappings={$dseRouteWeekdayMappings} />

		<br />

		<Pagination
			pagination={{
				page: $paginationData.currentPage,
				limit: $paginationData.limit,
				totalCount: $paginationData.totalCount,
				totalPages: $paginationData.totalPages
			}}
			on:limitChange={(event) => {
				// Create a new filters object with pagination details
				const newFilters = {
					...get(filters),
					page: event.detail.page,
					limit: event.detail.limit
				};

				// Update stores in one go to avoid redundant API calls
				filters.set(newFilters);

				// Fetch Journeys with updated filters
				fetchDSERouteWeekdayMappings(newFilters);

				// Clear selections when changing pages
			}}
			on:pageChange={(event) => {
				// Create a new filters object with pagination details
				console.log(event.detail);
				const newFilters = {
					...get(filters),
					page: event.detail.page,
					limit: event.detail.limit
				};

				// Update stores in one go to avoid redundant API calls
				filters.set(newFilters);

				// Fetch Journeys with updated filters
				fetchDSERouteWeekdayMappings(newFilters);
			}}
		/>
	</div>
{/if}

{#if $modalStatus.create}
	{console.log($modalStatus)}
	<RouteMappingCreator
		on:cancel={() => updateModalStatus('create', false)}
		on:save={(event) => {
			console.log(event.detail);
			handleCreateDSERouteWeekdayMapping(event.detail);
		}}
	/>
{/if}
