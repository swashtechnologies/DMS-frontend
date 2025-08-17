<script>
	import { onMount, onDestroy, createEventDispatcher } from 'svelte';

	// Props
	export let apiKey = '';
	export let initialLat = 37.7749;
	export let initialLng = -122.4194;
	export let placeholder = 'Search for a location...';
	export let zoom = 12;
	export let height = '400px';
	export let showCoordinates = true;
	export let mapStyles = []; // Custom map styles
	export let theme = 'light'; // light or dark

	// Internal state
	let map;
	let marker;
	let autocomplete;
	let searchInput;
	let geocoder;
	let isLoading = true;
	let error = null;
	let currentAddress = '';

	let lat = initialLat;
	let lng = initialLng;

	const dispatch = createEventDispatcher();

	// Cleanup function
	let cleanup = () => {};

	onMount(async () => {
		if (!apiKey) {
			error = 'Google Maps API key is required.';
			isLoading = false;
			return;
		}

		try {
			await loadGoogleMapsScript();
			initializeMap();
		} catch (err) {
			error = `Failed to load Google Maps: ${err.message}`;
			isLoading = false;
		}
	});

	onDestroy(() => {
		cleanup();
	});

	async function loadGoogleMapsScript() {
		return new Promise((resolve, reject) => {
			if (window.google?.maps) {
				resolve();
				return;
			}

			const script = document.createElement('script');
			script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
			script.async = true;
			script.defer = true;

			script.onload = resolve;
			script.onerror = () => reject(new Error('Failed to load Google Maps script'));

			document.head.appendChild(script);
		});
	}

	function initializeMap() {
		const mapOptions = {
			center: { lat, lng },
			zoom,
			styles: mapStyles,
			gestureHandling: 'cooperative',
			zoomControl: true,
			mapTypeControl: false,
			streetViewControl: false,
			fullscreenControl: true
		};

		map = new google.maps.Map(document.getElementById('map'), mapOptions);
		geocoder = new google.maps.Geocoder();

		marker = new google.maps.Marker({
			position: { lat, lng },
			map,
			draggable: true,
			animation: google.maps.Animation.DROP
		});

		// Set up event listeners
		const markerDragend = google.maps.event.addListener(marker, 'dragend', () =>
			updateCoords(marker.getPosition())
		);

		const mapClick = map.addListener('click', (event) => updateCoords(event.latLng));

		// Autocomplete setup with bounds restriction
		autocomplete = new google.maps.places.Autocomplete(searchInput, {
			types: ['geocode', 'establishment']
		});

		const autocompletePlaceChanged = autocomplete.addListener(
			'place_changed',
			handlePlaceSelection
		);

		// Setup cleanup function
		cleanup = () => {
			google.maps.event.removeListener(markerDragend);
			google.maps.event.removeListener(mapClick);
			google.maps.event.removeListener(autocompletePlaceChanged);
		};

		isLoading = false;
	}

	async function handlePlaceSelection() {
		const place = autocomplete.getPlace();

		if (!place.geometry) {
			error = 'Invalid location selected';
			return;
		}

		updateCoords(place.geometry.location, true);
		currentAddress = place.formatted_address;
	}

	async function updateCoords(location, centerMap = false) {
		lat = location.lat();
		lng = location.lng();

		marker.setPosition(location);
		if (centerMap) {
			map.panTo(location);
		}

		try {
			const result = await geocodePosition(location);
			currentAddress = result.formatted_address;
		} catch (err) {
			console.warn('Geocoding failed:', err);
		}

		dispatch('locationSelected', {
			latitude: lat,
			longitude: lng,
			address: currentAddress
		});
	}

	async function geocodePosition(latLng) {
		return new Promise((resolve, reject) => {
			geocoder.geocode({ location: latLng }, (results, status) => {
				if (status === google.maps.GeocoderStatus.OK && results[0]) {
					resolve(results[0]);
				} else {
					reject(new Error(`Geocoding failed: ${status}`));
				}
			});
		});
	}

	function handleSearchKeydown(event) {
		// Prevent form submission on enter
		if (event.key === 'Enter') {
			event.preventDefault();
		}
	}
</script>

<div class="map-container w-full space-y-4 {theme === 'dark' ? 'theme-dark' : 'theme-light'}">
	{#if error}
		<div
			class="error-message relative rounded-lg border border-red-400 bg-red-50 px-4 py-3 text-red-700 shadow-sm transition-all duration-300 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300"
			role="alert"
		>
			<span class="block sm:inline">{error}</span>
		</div>
	{/if}

	<!-- Search Box -->
	<div class="search-container relative">
		<div class="relative">
			<!-- Search Icon -->
			<div
				class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500 dark:text-gray-400"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 20 20"
					fill="currentColor"
					class="h-5 w-5"
				>
					<path
						fill-rule="evenodd"
						d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
						clip-rule="evenodd"
					/>
				</svg>
			</div>

			<input
				type="text"
				bind:this={searchInput}
				{placeholder}
				on:keydown={handleSearchKeydown}
				class="focus:ring-opacity-30 w-full rounded-lg border border-gray-300 bg-white p-3 pr-10 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
				disabled={isLoading}
			/>

			{#if isLoading}
				<div class="absolute top-1/2 right-3 -translate-y-1/2">
					<div
						class="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-blue-500"
					></div>
				</div>
			{/if}
		</div>
	</div>

	<!-- Map Container -->
	<div
		id="map"
		class="relative overflow-hidden rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl"
		style="height: {height};"
	>
		{#if isLoading}
			<div class="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
				<div class="flex flex-col items-center space-y-2">
					<div
						class="h-10 w-10 animate-spin rounded-full border-3 border-gray-300 border-t-blue-500"
					></div>
					<p class="text-sm text-gray-600 dark:text-gray-400">Loading map...</p>
				</div>
			</div>
		{/if}
	</div>

	<!-- Location Information -->
	{#if showCoordinates && !isLoading}
		<div
			class="location-info rounded-lg bg-gray-50 p-3 shadow-sm dark:bg-gray-800 dark:text-gray-200"
		>
			<div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
				<div class="flex items-center text-sm">
					<span class="mr-1 text-gray-500 dark:text-gray-400">Latitude:</span>
					<span class="font-medium">{lat.toFixed(6)}</span>
				</div>
				<div class="flex items-center text-sm">
					<span class="mr-1 text-gray-500 dark:text-gray-400">Longitude:</span>
					<span class="font-medium">{lng.toFixed(6)}</span>
				</div>
			</div>
			{#if currentAddress}
				<div class="mt-2 flex items-start text-sm">
					<span class="mr-1 shrink-0 text-gray-500 dark:text-gray-400">Address:</span>
					<span class="font-medium">{currentAddress}</span>
				</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	:global(.pac-container) {
		border-radius: 0.5rem;
		margin-top: 6px;
		box-shadow:
			0 10px 15px -3px rgba(0, 0, 0, 0.1),
			0 4px 6px -2px rgba(0, 0, 0, 0.05);
		border: 1px solid rgba(229, 231, 235, 1);
		overflow: hidden;
	}

	:global(.theme-dark .pac-container) {
		background-color: #1f2937;
		border-color: #374151;
	}

	:global(.pac-item) {
		padding: 10px 16px;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	:global(.theme-dark .pac-item),
	:global(.theme-dark .pac-item-query) {
		color: #e5e7eb;
		border-color: #374151;
	}

	:global(.pac-item:hover) {
		background-color: #f3f4f6;
	}

	:global(.theme-dark .pac-item:hover) {
		background-color: #374151;
	}

	:global(.pac-item-selected),
	:global(.pac-item-selected:hover) {
		background-color: #e5edff;
	}

	:global(.theme-dark .pac-item-selected),
	:global(.theme-dark .pac-item-selected:hover) {
		background-color: #2c3e50;
	}

	:global(.pac-icon) {
		margin-right: 12px;
	}

	:global(.pac-item-query) {
		font-size: 15px;
	}

	/* Custom scrollbar for autocomplete dropdown */
	:global(.pac-container::-webkit-scrollbar) {
		width: 6px;
	}

	:global(.pac-container::-webkit-scrollbar-track) {
		background: transparent;
	}

	:global(.pac-container::-webkit-scrollbar-thumb) {
		background-color: rgba(156, 163, 175, 0.5);
		border-radius: 20px;
	}

	:global(.theme-dark .pac-container::-webkit-scrollbar-thumb) {
		background-color: rgba(75, 85, 99, 0.5);
	}
</style>
