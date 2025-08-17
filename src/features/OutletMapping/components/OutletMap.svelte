<script>
	import { onMount, onDestroy, createEventDispatcher } from 'svelte';
	import { MapPin, Search, X, Target, Maximize, Sun, Moon } from 'lucide-svelte';
	import createAssetUrl from '$lib/createAssetUrl';

	// Props
	export let outlets = [];
	export let defaultRegion = { latitude: 40.7128, longitude: -74.006, zoom: 10 };
	export let mapTheme = 'light';

	// Internal state
	let mapContainer;
	let map;
	let markersLayer;
	let userLocationMarker;
	let allMarkers = [];
	let isLoading = true;
	let searchQuery = '';
	let filteredOutlets = [];
	let isSearchActive = false;
	let tileLayer;
	let L; // Store Leaflet instance
	let isMapInitialized = false;

	const dispatch = createEventDispatcher();

	// CSS resources for Leaflet
	const cssResources = [
		{ id: 'leaflet-css', href: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css' },
		{
			id: 'markercluster-css',
			href: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/MarkerCluster.css'
		},
		{
			id: 'markercluster-default-css',
			href: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/MarkerCluster.Default.css'
		}
	];

	// Watch for changes to outlets array
	$: if (outlets && isMapInitialized && L) {
		filteredOutlets = isSearchActive
			? outlets.filter(
					(outlet) =>
						outlet.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
						outlet.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
						outlet.channel?.toLowerCase().includes(searchQuery.toLowerCase())
				)
			: [...outlets];

		updateMarkers(L, createDefaultIcon(L));

		// Update map with new markers
		if (map && markersLayer) {
			if (map.hasLayer(markersLayer)) {
				map.removeLayer(markersLayer);
			}
			map.addLayer(markersLayer);

			// Only fit markers if there are markers and we're not in search mode
			if (allMarkers.length > 0 && !isSearchActive) {
				fitMarkers();
			}
		}
	}

	// Map initialization
	onMount(async () => {
		if (typeof window !== 'undefined') {
			try {
				await loadLeaflet();

				setTimeout(() => initializeMap(L), 100);
			} catch (error) {
				console.error('Failed to load Leaflet:', error);
				isLoading = false;
				showToast('Failed to load map. Please refresh the page.', 'error');
			}
		}
	});

	onDestroy(() => {
		if (map) map.remove();
	});

	// Load Leaflet and required CSS
	async function loadLeaflet() {
		// Dynamically import Leaflet
		const leaflet = await import('leaflet');
		L = leaflet.default;
		await import('leaflet.markercluster');

		// Load CSS resources
		cssResources.forEach((resource) => {
			if (!document.getElementById(resource.id)) {
				const link = document.createElement('link');
				link.id = resource.id;
				link.rel = 'stylesheet';
				link.href = resource.href;
				document.head.appendChild(link);
			}
		});
	}

	// Helper function to escape HTML
	function escapeHtml(unsafe) {
		return unsafe
			? String(unsafe)
					.replace(/&/g, '&amp;')
					.replace(/</g, '&lt;')
					.replace(/>/g, '&gt;')
					.replace(/"/g, '&quot;')
					.replace(/'/g, '&#039;')
					
			: '';
	}

	function initializeMap(L) {
		// Create map instance
		map = L.map(mapContainer, {
			zoomControl: false,
			attributionControl: true,
			minZoom: 3,
			maxZoom: 18
		}).setView([defaultRegion.latitude, defaultRegion.longitude], defaultRegion.zoom || 10);

		// Add tile layers
		setupTileLayers(L);

		// Add zoom controls
		L.control.zoom({ position: 'bottomright' }).addTo(map);

		// Initialize markers
		setupMarkers(L);

		// Set up event handlers
		setupEventHandlers(L);

		// Mark map as initialized
		isMapInitialized = true;
	}

	// Set up tile layers
	function setupTileLayers(L) {
		const lightTileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			attribution:
				'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
			maxZoom: 19
		});

		const darkTileLayer = L.tileLayer(
			'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
			{
				attribution:
					'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
				maxZoom: 19
			}
		);

		// Set initial tile layer based on theme
		tileLayer = mapTheme === 'dark' ? darkTileLayer : lightTileLayer;
		tileLayer.addTo(map);
	}

	// Set up markers on the map
	function setupMarkers(L) {
		// Define custom marker icons
		const defaultIcon = createDefaultIcon(L);

		// Initialize markers cluster group
		markersLayer = createMarkersClusterGroup(L);

		// Process outlets and add markers
		filteredOutlets = [...outlets];
		updateMarkers(L, defaultIcon);

		// Add markers to the cluster group and add to map
		if (allMarkers.length > 0) {
			markersLayer.addLayers(allMarkers);
			map.addLayer(markersLayer);
		}
	}

	// Create default icon for markers
	function createDefaultIcon(L) {
		return L.icon({
			iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
			iconSize: [25, 41],
			iconAnchor: [12, 41],
			popupAnchor: [1, -34],
			shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
			shadowSize: [41, 41]
		});
	}

	// Create user location icon
	function createUserLocationIcon(L) {
		return L.icon({
			iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
			iconSize: [30, 46],
			iconAnchor: [15, 46],
			popupAnchor: [1, -34],
			shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
			shadowSize: [41, 41],
			className: 'user-location-marker'
		});
	}

	// Create marker cluster group
	function createMarkersClusterGroup(L) {
		return L.markerClusterGroup({
			spiderfyOnMaxZoom: true,
			showCoverageOnHover: false,
			zoomToBoundsOnClick: true,
			maxClusterRadius: 40,
			iconCreateFunction: function (cluster) {
				const count = cluster.getChildCount();
				let size = count > 30 ? 'large' : count > 10 ? 'medium' : 'small';

				return L.divIcon({
					html: `<div class="flex items-center justify-center rounded-full bg-blue-500 text-white font-bold shadow-md w-full h-full">${count}</div>`,
					className: `custom-cluster-icon ${size}`,
					iconSize: L.point(40, 40)
				});
			}
		});
	}

	// Set up map event handlers
	function setupEventHandlers(L) {
		// Handle button clicks in popups
		mapContainer.addEventListener('click', (e) => {
			if (e.target && e.target.classList.contains('details-btn')) {
				const outletId = e.target.getAttribute('data-outlet-id');
				if (outletId) {
					dispatch('markerPress', { outletId });
				}
			}
		});

		// Location found event
		map.on('locationfound', handleLocationFound);

		// Location error event
		map.on('locationerror', handleLocationError);

		// Map ready event
		map.whenReady(() => {
			isLoading = false;
			dispatch('mapReady');

			// Initialize map with all markers visible if there are any
			if (allMarkers.length > 0) {
				setTimeout(fitMarkers, 300);
			}
		});

		// Resize handler
		window.addEventListener('resize', () => {
			if (map) map.invalidateSize();
		});
	}

	// Handle location found event
	function handleLocationFound(e) {
		isLoading = false;

		// Remove previous marker if exists
		if (userLocationMarker) {
			map.removeLayer(userLocationMarker);
		}

		// Add user location marker
		userLocationMarker = L.marker(e.latlng, {
			icon: createUserLocationIcon(L)
		}).addTo(map);

		userLocationMarker.bindPopup('<strong>You are here</strong>').openPopup();

		// Add accuracy circle with improved styling
		L.circle(e.latlng, e.accuracy / 2, {
			weight: 2,
			color: '#3B82F6',
			fillColor: '#3B82F6',
			fillOpacity: 0.1
		}).addTo(map);

		// Dispatch location found event
		dispatch('locationFound', {
			latitude: e.latlng.lat,
			longitude: e.latlng.lng,
			accuracy: e.accuracy
		});
	}

	// Handle location error event
	function handleLocationError(e) {
		isLoading = false;
		showToast(
			'Could not find your location. Please make sure location services are enabled.',
			'error'
		);

		dispatch('locationError', {
			message: e.message
		});
	}

	// Function to update markers based on filtered outlets
	function updateMarkers(L, defaultIcon) {
		// Clear existing markers
		if (markersLayer) {
			markersLayer.clearLayers();
			allMarkers = [];
		}

		// Add markers for each filtered outlet
		filteredOutlets.forEach((outlet) => {
			// Default to 0,0 if latitude/longitude is undefined
			const lat = parseFloat(outlet.location?.latitude) || 0;
			const lng = parseFloat(outlet.location?.longitude) || 0;

			// Skip invalid coordinates
			if (lat === 0 && lng === 0) return;

			const marker = createOutletMarker(L, defaultIcon, outlet, lat, lng);
			allMarkers.push(marker);
		});

		// Add markers to cluster layer
		if (allMarkers.length > 0 && markersLayer) {
			markersLayer.addLayers(allMarkers);
		}
	}

	// Create marker for an outlet
	function createOutletMarker(L, defaultIcon, outlet, lat, lng) {
		const themeClass = mapTheme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-800';

		const marker = L.marker([lat, lng], { icon: defaultIcon }).bindPopup(
			`<div class="p-3 ${themeClass} rounded-lg shadow-md">
				<img src="${createAssetUrl(outlet.storePicture)}" alt="${outlet.name}" class="w-full mb-3" />
				<h3 class="text-lg font-bold mb-2 pb-2 border-b-2 border-blue-500">${escapeHtml(outlet.name)}</h3>
				<div class="mb-3">
					<p class="flex items-center text-sm my-1">
						<span class="mr-2">📋</span> ${escapeHtml(outlet.category)}
					</p>
					<p class="flex items-center text-sm my-1 italic">
						<span class="mr-2">🔄</span> ${escapeHtml(outlet.channel)}
					</p>
				</div>
				<button class="details-btn w-full py-2 px-4 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded transition-all duration-200" data-outlet-id="${outlet._id}">View Details</button>
			</div>`,
			{
				maxWidth: 300,
				className: `outlet-popup ${mapTheme === 'dark' ? 'dark-theme' : ''}`
			}
		);

		// Store outlet ID with marker for reference
		marker._outletId = outlet._id;

		// Handle marker click
		marker.on('click', () => {
			dispatch('markerPress', {
				outletId: outlet._id
			});
		});

		return marker;
	}

	// Function to filter outlets based on search query
	function handleSearch() {
		isSearchActive = searchQuery.trim() !== '';

		if (isSearchActive) {
			const query = searchQuery.toLowerCase();
			filteredOutlets = outlets.filter(
				(outlet) =>
					outlet.name?.toLowerCase().includes(query) ||
					outlet.category?.toLowerCase().includes(query) ||
					outlet.channel?.toLowerCase().includes(query)
			);
		} else {
			filteredOutlets = [...outlets];
		}

		if (!L) return; // Ensure Leaflet is loaded

		updateMarkers(L, createDefaultIcon(L));

		// Update map layer
		if (map && markersLayer) {
			if (map.hasLayer(markersLayer)) {
				map.removeLayer(markersLayer);
			}
			map.addLayer(markersLayer);

			// Fit bounds to filtered markers
			if (allMarkers.length > 0) {
				fitMarkers();
			} else {
				showToast('No outlets found matching your search', 'info');
			}
		}
	}

	// Function to clear search
	function clearSearch() {
		searchQuery = '';
		handleSearch();
	}

	// Function to toggle map theme
	export function toggleMapTheme() {
		if (!map || !L) return;

		mapTheme = mapTheme === 'light' ? 'dark' : 'light';

		// Remove current tile layer
		if (tileLayer) {
			map.removeLayer(tileLayer);
		}

		if (mapTheme === 'dark') {
			tileLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
				attribution:
					'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
				maxZoom: 19
			});
		} else {
			tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
				attribution:
					'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
				maxZoom: 19
			});
		}

		tileLayer.addTo(map);

		// Update popup styles if any are open
		document.querySelectorAll('.outlet-popup').forEach((popup) => {
			if (mapTheme === 'dark') {
				popup.classList.add('dark-theme');
			} else {
				popup.classList.remove('dark-theme');
			}
		});
	}

	// Toast notification helper
	function showToast(message, type = 'info') {
		const toast = document.createElement('div');
		const bgColor =
			type === 'error'
				? 'bg-red-50 border-l-4 border-red-500'
				: type === 'success'
					? 'bg-green-50 border-l-4 border-green-500'
					: 'bg-blue-50 border-l-4 border-blue-500';

		const textColor = mapTheme === 'dark' ? 'text-white' : 'text-gray-800';

		toast.className = `fixed bottom-8 left-1/2 transform -translate-x-1/2 px-4 py-3 rounded-lg shadow-lg z-50 transition-all duration-300 opacity-0 ${bgColor} ${textColor}`;
		toast.innerHTML = `<span>${message}</span>`;

		mapContainer.appendChild(toast);

		setTimeout(() => {
			toast.classList.add('opacity-100');
			toast.classList.remove('opacity-0');
		}, 10);

		setTimeout(() => {
			toast.classList.remove('opacity-100');
			toast.classList.add('opacity-0');
			setTimeout(() => {
				toast.remove();
			}, 300);
		}, 3000);
	}

	// Function to locate the user
	export function locateUser() {
		if (!map) return;

		isLoading = true;
		showToast('Finding your location...', 'info');

		map.locate({
			setView: true,
			maxZoom: 16,
			enableHighAccuracy: true
		});
	}

	// Function to fit bounds to all markers
	export function fitMarkers() {
		if (!map || !L || allMarkers.length === 0) return;

		const group = L.featureGroup(allMarkers);
		map.fitBounds(group.getBounds().pad(0.1));
	}

	// Function to zoom to specific outlet
	export function zoomToOutlet(outletId) {
		if (!map) return;

		const marker = allMarkers.find((m) => m._outletId === outletId);
		if (marker) {
			map.setView(marker.getLatLng(), 16);
			marker.openPopup();
		}
	}
</script>

<div
	class={`relative h-full min-h-[500px] w-full ${mapTheme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'}`}
>
	<!-- Map Container -->
	<div bind:this={mapContainer} class="h-full min-h-[500px] w-full"></div>

	<!-- Loading Indicator -->
	{#if isLoading}
		<div class="bg-opacity-30 absolute inset-0 z-50 flex items-center justify-center bg-black">
			<div
				class={`flex items-center space-x-3 rounded-lg px-4 py-3 shadow-lg ${mapTheme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'}`}
			>
				<div class="h-6 w-6 animate-spin rounded-full border-2 border-t-blue-500"></div>
				<span>Loading map...</span>
			</div>
		</div>
	{/if}

	<!-- UI Controls Wrapper - Ensures controls stay on top of map -->
	<div class="pointer-events-none absolute inset-0">
		<div class="relative h-full w-full">
			<!-- Search Bar - Moved higher to avoid obstruction -->
			<div
				class="pointer-events-auto absolute top-6 left-1/2 z-40 w-full max-w-md -translate-x-1/2 transform px-4"
			>
				<div class="relative w-full">
					<input
						type="text"
						bind:value={searchQuery}
						placeholder="Search outlets..."
						class={`w-full rounded-lg py-2 pr-10 pl-10 shadow-md transition-all outline-none focus:ring-2 focus:ring-blue-500 ${mapTheme === 'dark' ? 'bg-gray-800 text-white placeholder-gray-400' : 'bg-white text-gray-800'}`}
						on:keydown={(e) => e.key === 'Enter' && handleSearch()}
					/>

					<div class="absolute top-2.5 left-3 text-gray-500">
						<Search size={18} />
					</div>

					{#if searchQuery}
						<button
							class="absolute top-2.5 right-10 text-gray-500 hover:text-gray-700"
							on:click={clearSearch}
							aria-label="Clear search"
						>
							<X size={18} />
						</button>
					{/if}

					<button
						class="absolute top-2.5 right-3 text-blue-500 hover:text-blue-700"
						on:click={handleSearch}
						aria-label="Search"
					>
						<Search size={18} />
					</button>
				</div>
			</div>

			<!-- Results counter when search is active -->
			{#if isSearchActive}
				<div
					class={`pointer-events-auto absolute top-20 left-1/2 z-40 -translate-x-1/2 transform rounded-full px-3 py-1 text-sm shadow-md ${mapTheme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'}`}
				>
					Found {filteredOutlets.length}
					{filteredOutlets.length === 1 ? 'outlet' : 'outlets'}
				</div>
			{/if}

			<!-- Map Controls -->
			<div class="pointer-events-auto absolute right-4 bottom-24 z-40 flex flex-col space-y-3">
				<button
					class={`flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition-all hover:scale-110 active:scale-95 ${mapTheme === 'dark' ? 'bg-gray-800 text-blue-400 hover:bg-gray-700' : 'bg-white text-blue-500 hover:bg-gray-50'}`}
					on:click={locateUser}
					title="Find my location"
				>
					<MapPin size={20} />
				</button>

				<button
					class={`flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition-all hover:scale-110 active:scale-95 ${mapTheme === 'dark' ? 'bg-gray-800 text-blue-400 hover:bg-gray-700' : 'bg-white text-blue-500 hover:bg-gray-50'}`}
					on:click={fitMarkers}
					title="View all outlets"
				>
					<Maximize size={20} />
				</button>

				<button
					class={`flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition-all hover:scale-110 active:scale-95 ${mapTheme === 'dark' ? 'bg-gray-800 text-blue-400 hover:bg-gray-700' : 'bg-white text-blue-500 hover:bg-gray-50'}`}
					on:click={toggleMapTheme}
					title="Toggle map theme"
				>
					{#if mapTheme === 'light'}
						<Moon size={20} />
					{:else}
						<Sun size={20} />
					{/if}
				</button>
			</div>
		</div>
	</div>
</div>

<style>
	/* Additional custom styles for Leaflet elements */
	:global(.user-location-marker) {
		filter: hue-rotate(120deg) brightness(1.2);
	}

	:global(.custom-cluster-icon.small) {
		width: 36px !important;
		height: 36px !important;
	}

	:global(.custom-cluster-icon.medium) {
		width: 45px !important;
		height: 45px !important;
	}

	:global(.custom-cluster-icon.large) {
		width: 54px !important;
		height: 54px !important;
	}

	:global(.outlet-popup.dark-theme .leaflet-popup-content-wrapper) {
		background-color: #1f2937;
	}

	:global(.outlet-popup.dark-theme .leaflet-popup-tip) {
		background-color: #1f2937;
	}

	/* Fix for map container filling available space */
	:global(.leaflet-container) {
		z-index: 1;
		width: 100%;
		height: 100%;
		min-height: 500px;
	}
</style>
