<!-- HierarchyDriller.svelte -->
<script>
	import { onMount } from 'svelte';
	import { ChevronLeft, ChevronRight, Users, Map, Building, Eye, X } from 'lucide-svelte';
	import { writable, derived, get } from 'svelte/store';
	import HierarchyUserCard from './HierarchyUserCard.svelte';
	import BreadCrumbs from './Breadcrumbs.svelte';

	import HierarchyOutletCard from './HierarchyOutletCard.svelte';
	import RouteCard from './RouteCard.svelte';
	import { fetchWithCache } from '$lib/cache';
	import { getDirectSubordinateRoles } from '../../../features/Dashboard/utils/hierarchyUtils';

	// Define constants
	const ADMIN = 'ADMIN'; // Define missing ADMIN constant

	// Props
	export let user;
	export let onClose = () => {}; // Add close handler prop

	// Stores similar to Jotai atoms
	const hierarchyStack = writable([]);
	const currentHierarchy = writable({ userId: null, territoryIds: [], role: null });
	const currentChildren = writable([]);
	const loading = writable(false);
	const isWholesaleView = writable(false);
	const currentRoutes = writable([]);
	const viewingRoutes = writable(false);
	const selectedRoute = writable(null);

	// Set initial values
	const initialUserId = user?._id;
	const initialRole = user?.role;
	const initialTerritoryIds = user?.territoryIds;

	// Functions
	function toggleViewMode() {
		isWholesaleView.update((value) => !value);
		hierarchyStack.set([]);
		currentHierarchy.set({
			userId: initialUserId,
			territoryIds: initialTerritoryIds,
			role: initialRole
		});
		viewingRoutes.set(false);
		selectedRoute.set(null);
		currentRoutes.set([]);
	}

	function isEndpointRole(role) {
		return (get(isWholesaleView) && role === 'STL') || (!get(isWholesaleView) && role === 'DSE');
	}

	async function fetchRoutes(userId, territoryIds, role) {
		loading.set(true);
		viewingRoutes.set(true);
		console.log('Fetching routes...', userId, role, territoryIds);

		const cacheKey = `routes-${userId}-${role}-${get(isWholesaleView)}`;
		const endpoint =
			role === 'DSE'
				? `dse-route-weekday-mapping/list-all-assigned-routes/${userId}`
				: `/stl-route-weekday-mapping/list-all-assigned-routes/${userId}`;

		try {
			const routes = await fetchWithCache(cacheKey, endpoint);
			console.log('Fetched routes:', routes);
			currentRoutes.set(routes);
		} catch (error) {
			console.error('Could not fetch routes:', error);
			currentRoutes.set([]);
		} finally {
			loading.set(false);
		}
	}

	async function fetchOutletsForRoute(routeId) {
		loading.set(true);
		const userId = get(currentHierarchy).userId;

		const cacheKey = `outlets-route-${routeId}-${get(isWholesaleView)}-${userId}`;
		const endpoint = get(isWholesaleView) ? '/outlet/list-wholesale-outlets' : '/outlet/list';

		try {
			const outlets = await fetchWithCache(cacheKey, endpoint, {
				routeId: routeId,
				userIdOfInterest: userId
			});
			currentChildren.set(outlets || []);
		} catch (error) {
			console.error('Could not fetch outlet data:', error);
			currentChildren.set([]);
		} finally {
			loading.set(false);
		}
	}

	async function fetchChildren(hierarchyData) {
		if (!hierarchyData.userId || !hierarchyData.role) return;

		loading.set(true);
		viewingRoutes.set(false);

		if (isEndpointRole(hierarchyData.role)) {
			await fetchRoutes(hierarchyData.userId, hierarchyData.territoryIds, hierarchyData.role);
			return;
		}

		const subordinateRoles = getDirectSubordinateRoles(hierarchyData.role, get(isWholesaleView));
		if (!subordinateRoles || subordinateRoles.length === 0) {
			currentChildren.set([]);
			loading.set(false);
			return;
		}

		const subordinateRole = subordinateRoles[0];
		console.log('Subordinate role', subordinateRole);
		const cacheKey = `children-${hierarchyData.userId}-${subordinateRole}`;
		const endpoint = '/user/list';
		const queryParams = { role: subordinateRole };
		if (hierarchyData.role !== ADMIN) {
			queryParams.reportsTo = hierarchyData.userId;
		}

		try {
			const children = await fetchWithCache(cacheKey, endpoint, queryParams);
			currentChildren.set(children || []);
		} catch (error) {
			console.error('Could not fetch hierarchy data:', error);
			currentChildren.set([]);
		} finally {
			loading.set(false);
		}
	}

	function selectRoute(route) {
		selectedRoute.set(route);
		viewingRoutes.set(false);
		fetchOutletsForRoute(route._id);
	}

	function backToRoutes() {
		viewingRoutes.set(true);
		selectedRoute.set(null);
	}

	function drillDown(child) {
		console.log('Drilling down ', child);
		if (!child.role) {
			return; // Can't drill into outlets
		}

		hierarchyStack.update((stack) => [...stack, get(currentHierarchy)]);

		currentHierarchy.set({
			userId: child._id,
			territoryIds: child.territoryIds,
			role: child.role
		});
	}

	function drillUp(index) {
		if (index === -1) {
			// Go back to root
			hierarchyStack.set([]);
			currentHierarchy.set({
				userId: initialUserId,
				territoryIds: initialTerritoryIds,
				role: initialRole
			});
			viewingRoutes.set(false);
			selectedRoute.set(null);
		} else if (index >= 0) {
			const stack = get(hierarchyStack);
			if (index < stack.length) {
				const newStack = stack.slice(0, index);
				const target = stack[index];
				hierarchyStack.set(newStack);
				currentHierarchy.set(target);
				viewingRoutes.set(false);
				selectedRoute.set(null);
			}
		}
	}

	// Initialize data on component mount
	onMount(() => {
		// Set the initial hierarchy data
		currentHierarchy.set({
			userId: initialUserId,
			territoryIds: initialTerritoryIds,
			role: initialRole
		});

		// Initial data fetch will be triggered by the reactive statement below
	});

	// Watch for changes to currentHierarchy
	$: if ($currentHierarchy && $currentHierarchy.userId && $currentHierarchy.role) {
		console.log('Current hierarchy changed, fetching children', $currentHierarchy);
		fetchChildren($currentHierarchy);
	}

	// Watch for changes to isWholesaleView
	$: if ($isWholesaleView !== undefined) {
		const hierData = get(currentHierarchy);
		if (hierData.userId && hierData.role) {
			fetchChildren(hierData);
		}
	}
</script>

<div class="flex h-full w-full flex-col bg-gray-50">
	<!-- Header -->
	<header class="bg-blue-600 p-6 text-white shadow-md">
		<div class="container mx-auto flex items-center justify-between">
			<div>
				<h1 class="text-2xl font-bold">Bird Eye</h1>
				<p class="text-blue-100">Navigate through your hierarchy</p>
			</div>
			<div class="flex items-center">
				<Eye class="mr-2 h-5 w-5" />
				<span class="mr-3 text-sm font-medium">View Mode:</span>
				<div class="flex items-center rounded-full bg-blue-700 p-1">
					<button
						class="rounded-full px-4 py-1 text-sm transition-all {!$isWholesaleView
							? 'bg-white font-medium text-blue-700'
							: 'text-blue-100'}"
						on:click={() => toggleViewMode()}
					>
						Non-Wholesale
					</button>
					<button
						class="rounded-full px-4 py-1 text-sm transition-all {$isWholesaleView
							? 'bg-white font-medium text-blue-700'
							: 'text-blue-100'}"
						on:click={() => toggleViewMode()}
					>
						Wholesale
					</button>
				</div>
				<!-- Close Button -->
				<button
					class="ml-4 rounded-full p-2 transition-colors hover:bg-blue-700"
					on:click={onClose}
					aria-label="Close"
				>
					<X class="h-5 w-5" />
				</button>
			</div>
		</div>
	</header>

	<!-- Main Content -->
	<main class="container mx-auto min-h-0 flex-1 overflow-auto p-6">
		<BreadCrumbs stack={$hierarchyStack} current={$currentHierarchy} onDrillUp={drillUp} />

		<!-- Context-specific controls -->
		<div class="my-4">
			{#if $selectedRoute && !$viewingRoutes}
				<button
					class="flex items-center rounded-lg bg-blue-50 px-4 py-2 text-blue-600 transition-colors hover:bg-blue-100"
					on:click={backToRoutes}
				>
					<ChevronLeft class="mr-2 h-4 w-4" />
					<span>Back to Routes</span>
				</button>

				<h2 class="mt-4 flex items-center text-lg font-semibold text-gray-700">
					<Map class="mr-2 h-5 w-5 text-blue-500" />
					Outlets for Route: {$selectedRoute.name}
				</h2>
			{/if}

			{#if $viewingRoutes}
				<h2 class="flex items-center text-lg font-semibold text-gray-700">
					<Map class="mr-2 h-5 w-5 text-blue-500" />
					Routes for {$currentHierarchy.role}
				</h2>
			{/if}
		</div>

		<!-- Content area -->
		<div class="rounded-xl border border-gray-200 bg-white shadow-sm">
			{#if $loading}
				<div class="flex flex-col items-center justify-center p-12">
					<div
						class="h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"
					></div>
					<p class="mt-4 text-gray-500">Loading...</p>
				</div>
			{:else if $viewingRoutes ? $currentRoutes.length === 0 : $currentChildren.length === 0}
				<div class="p-8 text-center">
					<div class="inline-block rounded-lg bg-gray-50 p-6">
						{#if $viewingRoutes}
							<Map class="mx-auto mb-3 h-12 w-12 text-gray-300" />
							<p class="text-gray-500">No routes found</p>
						{:else if $selectedRoute}
							<Building class="mx-auto mb-3 h-12 w-12 text-gray-300" />
							<p class="text-gray-500">No outlets found for this route</p>
						{:else if isEndpointRole($currentHierarchy.role)}
							<Users class="mx-auto mb-3 h-12 w-12 text-gray-300" />
							<p class="text-gray-500">No team members found</p>
						{:else}
							<Users class="mx-auto mb-3 h-12 w-12 text-gray-300" />
							<p class="text-gray-500">
								No {$currentHierarchy.role === 'STL' ? 'STLs' : 'team members'} found
							</p>
						{/if}
					</div>
				</div>
			{:else}
				<div class="grid grid-cols-1 gap-4 p-6 md:grid-cols-1 lg:grid-cols-1">
					{#if $viewingRoutes}
						{#each $currentRoutes as route (route._id)}
							<RouteCard {route} onPress={() => selectRoute(route)} />
						{/each}
					{:else if $selectedRoute}
						{#each $currentChildren as outlet (outlet._id)}
							<HierarchyOutletCard {outlet} />
						{/each}
					{:else}
						{#each $currentChildren as user (user._id)}
							<HierarchyUserCard
								{user}
								isWholesaleView={$isWholesaleView}
								onPress={() => drillDown(user)}
							/>
						{/each}
					{/if}
				</div>
			{/if}
		</div>
	</main>
</div>
