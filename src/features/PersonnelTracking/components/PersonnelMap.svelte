<script>
	import { onMount, onDestroy, createEventDispatcher } from 'svelte';
	import { MapPin, Search, X, Target, Maximize, Sun, Moon, User, UserCircle2 } from 'lucide-svelte';

	// Props
	export let users = []; // List of users with live location data
	export let defaultRegion = { latitude: 40.7128, longitude: -74.006, zoom: 10 };
	export let mapTheme = 'light';
	export let refreshInterval = 5000; // Default refresh interval: 5 seconds
	export let selectedUserId = null; // Track selected user

	// Internal state
	let mapContainer;
	let map;
	let markersLayer;
	let userLocationMarker; // Admin/viewer's location
	let userMarkers = new Map(); // Map of userId -> marker for efficient updates
	let isLoading = true;
	let searchQuery = '';
	let filteredUsers = [];
	let isSearchActive = false;
	let tileLayer;
	let refreshTimerId;
	let lastRefreshTime = null;
	let L; // Store Leaflet instance
	let userColors = {}; // Store user colors for consistency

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

	// Map initialization
	onMount(async () => {
		if (typeof window !== 'undefined') {
			try {
				await loadLeaflet();
				setTimeout(() => initializeMap(L), 100);

				// Start periodic refresh
				startPeriodicRefresh();
			} catch (error) {
				console.error('Failed to load Leaflet:', error);
				isLoading = false;
				showToast('Failed to load map. Please refresh the page.', 'error');
			}
		}
	});

	onDestroy(() => {
		if (map) map.remove();
		if (refreshTimerId) clearInterval(refreshTimerId);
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

	// Generate a consistent color for each user
	function getUserColor(userId) {
		if (!userColors[userId]) {
			// Generate a deterministic color based on userId
			const hash = userId.split('').reduce((acc, char) => {
				return char.charCodeAt(0) + ((acc << 5) - acc);
			}, 0);
			const hue = Math.abs(hash) % 360;
			userColors[userId] = `hsl(${hue}, 70%, 60%)`;
		}
		return userColors[userId];
	}

	// Set up markers on the map
	function setupMarkers(L) {
		// Initialize markers cluster group
		markersLayer = createMarkersClusterGroup(L);

		// Process users and add markers
		filteredUsers = [...users];
		updateMarkers(L);

		// Add markers layer to map
		map.addLayer(markersLayer);
	}

	// Create custom icon for user location markers
	function createUserLocationIcon(L, userId) {
		const color = getUserColor(userId);
		const userMarkerHtml = `
			<div style="background-color: ${color}; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);">
				<svg width="20" height="20" viewBox="0 0 24 24" fill="white" stroke="white">
					<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
					<circle cx="12" cy="7" r="4"></circle>
				</svg>
			</div>
		`;

		return L.divIcon({
			html: userMarkerHtml,
			className: 'user-location-marker',
			iconSize: [36, 36],
			iconAnchor: [18, 18],
			popupAnchor: [0, -18]
		});
	}

	// Create viewer location icon
	function createViewerLocationIcon(L) {
		return L.icon({
			iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
			iconSize: [30, 46],
			iconAnchor: [15, 46],
			popupAnchor: [1, -34],
			shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
			shadowSize: [41, 41],
			className: 'viewer-location-marker'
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

	// Format the date/time in a user-friendly way
	function formatTimestamp(timestamp) {
		const date = new Date(timestamp);
		const now = new Date();
		const diffMinutes = Math.floor((now - date) / (1000 * 60));

		if (diffMinutes < 1) {
			return 'Just now';
		} else if (diffMinutes < 60) {
			return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
		} else if (diffMinutes < 1440) {
			// less than a day
			const hours = Math.floor(diffMinutes / 60);
			return `${hours} hour${hours > 1 ? 's' : ''} ago`;
		} else {
			// Format as date + time for older timestamps
			return date.toLocaleString();
		}
	}

	// Format speed in user-friendly way
	function formatSpeed(speedMps) {
		if (speedMps === null || speedMps === undefined) return 'N/A';

		// Convert m/s to km/h
		const speedKmh = speedMps * 3.6;
		return `${speedKmh.toFixed(1)} km/h`;
	}

	// Format heading in user-friendly way
	function formatHeading(heading) {
		if (heading === null || heading === undefined) return 'N/A';

		const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'N'];
		const index = Math.round(heading / 45);
		return `${directions[index]} (${heading.toFixed(0)}°)`;
	}

	// Set up map event handlers
	function setupEventHandlers(L) {
		// Handle button clicks in popups
		mapContainer.addEventListener('click', (e) => {
			if (e.target && e.target.classList.contains('details-btn')) {
				const userId = e.target.getAttribute('data-user-id');
				if (userId) {
					selectedUserId = userId;
					dispatch('userSelect', { userId });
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
			if (users.length > 0) {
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
			icon: createViewerLocationIcon(L)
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

	// Function to update markers based on filtered users
	function updateMarkers(L) {
		if (!markersLayer || !L) return;

		// Get current marker positions to check for updates
		const currentMarkerIds = new Set(Array.from(userMarkers.keys()));

		// Process each user
		filteredUsers.forEach((userData) => {
			// Extract user and location data from the new structure
			const user = userData.user;
			const location = userData.location;

			// Skip invalid coordinates
			if (!location.latitude || !location.longitude) return;

			const lat = parseFloat(location.latitude);
			const lng = parseFloat(location.longitude);

			// Skip invalid coordinates
			if (isNaN(lat) || isNaN(lng)) return;

			// Use _id as the userId
			const userId = user._id;

			// If this marker already exists, update its position
			if (userMarkers.has(userId)) {
				const marker = userMarkers.get(userId);
				const newLatLng = new L.LatLng(lat, lng);

				// Update marker position with animation
				marker.setLatLng(newLatLng);

				// Update popup content with the new data structure
				const popupContent = createUserPopupContent(userData);
				marker.getPopup().setContent(popupContent);

				// Mark this marker as processed
				currentMarkerIds.delete(userId);
			} else {
				// Create new marker for this user
				const marker = createUserMarker(L, userData);
				userMarkers.set(userId, marker);
				markersLayer.addLayer(marker);
			}
		});

		// Remove markers for users who are no longer in the data
		currentMarkerIds.forEach((id) => {
			const marker = userMarkers.get(id);
			if (marker) {
				markersLayer.removeLayer(marker);
				userMarkers.delete(id);
			}
		});
	}

	// Create marker for a user
	function createUserMarker(L, userData) {
		const user = userData.user;
		const location = userData.location;
		const userId = user._id;
		const userIcon = createUserLocationIcon(L, userId);

		const marker = L.marker([location.latitude, location.longitude], {
			icon: userIcon,
			// If the user is moving, animate the marker
			// This creates a bounce effect when the marker is placed
			bounceOnAdd: location.speed > 0.5
		});

		const popupContent = createUserPopupContent(userData);

		marker.bindPopup(popupContent, {
			maxWidth: 300,
			className: `user-popup ${mapTheme === 'dark' ? 'dark-theme' : ''}`
		});

		// Store user ID with marker for reference
		marker._userId = userId;

		// Handle marker click
		marker.on('click', () => {
			selectedUserId = userId;
			dispatch('userSelect', { userId });
		});

		return marker;
	}

	// Create popup content for a user
	function createUserPopupContent(userData) {
		const user = userData.user;
		const location = userData.location;
		const themeClass = mapTheme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-800';
		const userName = user.username || `User ${user._id.slice(-4)}`;

		// For timestamp, you may need to adapt this based on your actual data
		// If your data includes a timestamp field, use that instead
		const timeSince = formatTimestamp(new Date()); // or use location.timestamp if available

		return `
    <div class="p-3 ${themeClass} rounded-lg shadow-md">
      <h3 class="text-lg font-bold mb-2 pb-2 border-b-2 border-blue-500">${escapeHtml(userName)}</h3>
      <div class="mb-3">
        <p class="flex items-center text-sm my-1">
          <span class="mr-2">🕒</span> ${escapeHtml(timeSince)}
        </p>
        ${
					location.speed !== null
						? `
          <p class="flex items-center text-sm my-1">
            <span class="mr-2">⚡</span> Speed: ${escapeHtml(formatSpeed(location.speed))}
          </p>
        `
						: ''
				}
        ${
					location.heading !== null
						? `
          <p class="flex items-center text-sm my-1">
            <span class="mr-2">🧭</span> Heading: ${escapeHtml(formatHeading(location.heading))}
          </p>
        `
						: ''
				}
        ${
					location.accuracy !== null
						? `
          <p class="flex items-center text-sm my-1">
            <span class="mr-2">📍</span> Accuracy: ±${escapeHtml(location.accuracy.toFixed(1))}m
          </p>
        `
						: ''
				}
        ${
					location.altitude !== null
						? `
          <p class="flex items-center text-sm my-1">
            <span class="mr-2">🏔️</span> Altitude: ${escapeHtml(location.altitude.toFixed(1))}m
          </p>
        `
						: ''
				}
      </div>
      <button class="details-btn w-full py-2 px-4 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded transition-all duration-200" data-user-id="${user._id}">View Details</button>
    </div>
  `;
	}

	// Function to filter users based on search query
	function handleSearch() {
		isSearchActive = searchQuery.trim() !== '';

		if (isSearchActive) {
			const query = searchQuery.toLowerCase().trim();
			filteredUsers = users.filter(
				(userData) =>
					(userData.user.username && userData.user.username.toLowerCase().includes(query)) ||
					(userData.user._id && userData.user._id.toLowerCase().includes(query)) ||
					(userData.user.email && userData.user.email.toLowerCase().includes(query))
			);
		} else {
			filteredUsers = [...users];
		}

		if (!L) return; // Ensure Leaflet is loaded

		updateMarkers(L);

		// Fit bounds to filtered markers
		if (filteredUsers.length > 0) {
			fitMarkers();
		} else {
			showToast('No users found matching your search', 'info');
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
		document.querySelectorAll('.user-popup').forEach((popup) => {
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

	// Function to locate the user (viewer/admin)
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
		if (!map || !L || userMarkers.size === 0) return;

		const markers = Array.from(userMarkers.values());
		const group = L.featureGroup(markers);
		map.fitBounds(group.getBounds().pad(0.1));
	}

	// Function to zoom to specific user
	export function zoomToUser(userId) {
		if (!map) return;

		const marker = userMarkers.get(userId);
		if (marker) {
			map.setView(marker.getLatLng(), 16);
			marker.openPopup();
		}
	}

	// Function to refresh user locations from backend
	export async function refreshUserLocations() {
		try {
			// Dispatch event to request fresh data
			dispatch('requestLocationUpdates');
			lastRefreshTime = new Date();

			// Update the markers after refresh
			if (L) updateMarkers(L);

			return true;
		} catch (error) {
			console.error('Failed to refresh user locations:', error);
			showToast('Failed to refresh user locations', 'error');
			return false;
		}
	}

	// Start periodic refresh of user locations
	function startPeriodicRefresh() {
		if (refreshTimerId) clearInterval(refreshTimerId);

		refreshTimerId = setInterval(async () => {
			await refreshUserLocations();
		}, refreshInterval);
	}

	// Watch for changes in user data
	$: {
		if (users && L) {
			filteredUsers = isSearchActive ? filteredUsers : [...users];
			updateMarkers(L);
		}
	}

	// Watch for selectedUserId changes
	$: {
		if (selectedUserId && userMarkers.has(selectedUserId)) {
			zoomToUser(selectedUserId);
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
						placeholder="Search users..."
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
					Found {filteredUsers.length}
					{filteredUsers.length === 1 ? 'user' : 'users'}
				</div>
			{/if}

			<!-- Last refreshed indicator -->
			{#if lastRefreshTime}
				<div
					class={`pointer-events-auto absolute bottom-4 left-4 z-40 rounded-lg px-3 py-1 text-xs shadow-md ${mapTheme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'}`}
				>
					Last updated: {formatTimestamp(lastRefreshTime)}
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
					title="View all users"
				>
					<Maximize size={20} />
				</button>

				<button
					class={`flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition-all hover:scale-110 active:scale-95 ${mapTheme === 'dark' ? 'bg-gray-800 text-blue-400 hover:bg-gray-700' : 'bg-white text-blue-500 hover:bg-gray-50'}`}
					on:click={refreshUserLocations}
					title="Refresh user locations"
				>
					<svg
						viewBox="0 0 24 24"
						width="20"
						height="20"
						stroke="currentColor"
						stroke-width="2"
						fill="none"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path
							d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"
						/>
					</svg>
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
		filter: drop-shadow(0px 2px 3px rgba(0, 0, 0, 0.5));
	}

	:global(.viewer-location-marker) {
		filter: hue-rotate(120deg) brightness(1.2);
	}

	:global(.custom-cluster-icon) {
		width: 40px;
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		background-color: rgba(59, 130, 246, 0.8);
		color: white;
		font-weight: bold;
		box-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
		border: 2px solid white;
	}

	:global(.custom-cluster-icon.small) {
		width: 36px;
		height: 36px;
		font-size: 12px;
	}

	:global(.custom-cluster-icon.medium) {
		width: 45px;
		height: 45px;
		font-size: 14px;
	}

	:global(.custom-cluster-icon.large) {
		width: 55px;
		height: 55px;
		font-size: 16px;
	}

	:global(.user-popup.dark-theme .leaflet-popup-content-wrapper) {
		background-color: #1f2937;
		color: white;
	}

	:global(.user-popup.dark-theme .leaflet-popup-tip) {
		background-color: #1f2937;
	}

	:global(.leaflet-control-zoom) {
		border: none !important;
		margin-right: 10px !important;
		margin-bottom: 10px !important;
	}

	:global(.leaflet-control-zoom a) {
		width: 30px !important;
		height: 30px !important;
		line-height: 30px !important;
		border-radius: 4px !important;
		box-shadow: 0 1px 5px rgba(0, 0, 0, 0.2) !important;
	}
</style>
