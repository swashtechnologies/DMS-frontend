<script>
	

	// Props for the component
	export let visitData;

	// State for expandable sections
	let showRouteInfo = false;
	let showDSEInfo = false;
	let showDSEPath = false;
	let showLocation = false;

	// Import Lucide icons
	import {
		ChevronDown,
		CheckCircle,
		XCircle,
		ChevronRight,
		MapPin,
		User,
		Briefcase,
		Map
	} from 'lucide-svelte';

	const isVisitSuccessful = (visit) => {
		return visit.orderIds && visit.orderIds.length > 0;
	};

	// Format date/time
	function formatDateTime(dateString) {
		if (!dateString) return 'Not available';
		const date = new Date(dateString);
		return date.toLocaleString();
	}

	// Get visit status
	function getVisitStatus() {
		return 'Completed';
	}
</script>

<div class="my-5 max-w-4xl overflow-hidden rounded-xl bg-white shadow-md">
	<!-- Main info section - always visible -->
	<div>
		<div
			class="flex items-center justify-between rounded-t-xl border-b border-gray-200 bg-white px-6 py-5 shadow-sm"
		>
			<h2 class="text-2xl font-bold text-gray-900">
				{visitData.outletName}
			</h2>
			<span
				class="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium
			  ${isVisitSuccessful(visitData) ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'} 
			  ${isVisitSuccessful(visitData) ? 'ring-1 ring-emerald-600/20' : 'ring-1 ring-rose-600/20'}"
			>
				{#if isVisitSuccessful(visitData)}
					<CheckCircle class="mr-1.5 h-3.5 w-3.5 text-emerald-500" />Successful
				{:else}
					<XCircle class="mr-1.5 h-3.5 w-3.5 text-rose-500" />Unsuccessful
				{/if}
			</span>
		</div>

		<div class="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 md:grid-cols-4">
			<div class="flex flex-col">
				<span class="mb-1 text-xs text-gray-500">Outlet</span>
				<span class="text-sm font-medium text-gray-800"
					>{visitData.outletName || visitData.outletId}</span
				>
			</div>

			<div class="flex flex-col">
				<span class="mb-1 text-xs text-gray-500">Type</span>
				<span class="text-sm font-medium text-gray-800"
					>{visitData.isWholesaleVisit ? 'Wholesale' : 'Retail'}</span
				>
			</div>

			<div class="flex flex-col">
				<span class="mb-1 text-xs text-gray-500">Check-in</span>
				<span class="text-sm font-medium text-gray-800"
					>{formatDateTime(visitData.checkInTime)}</span
				>
			</div>

			<div class="flex flex-col">
				<span class="mb-1 text-xs text-gray-500">DSE</span>
				<span class="text-sm font-medium text-gray-800"
					>{visitData.dseInfo?.username || 'Not available'}</span
				>
			</div>

			<div class="flex flex-col">
				<span class="mb-1 text-xs text-gray-500">Route</span>
				<span class="text-sm font-medium text-gray-800"
					>{visitData.routeInfo?.name || 'Not available'}</span
				>
			</div>

			<div class="flex flex-col">
				<span class="mb-1 text-xs text-gray-500">Area</span>
				<span class="text-sm font-medium text-gray-800">
					{visitData.routePath && visitData.routePath.length >= 4
						? `${visitData.routePath[3].name}, ${visitData.routePath[2].name}`
						: 'Not available'}
				</span>
			</div>

			<div class="flex flex-col">
				<span class="mb-1 text-xs text-gray-500">Orders</span>
				<span class="text-sm font-medium text-gray-800">{visitData.orderIds?.length || 0}</span>
			</div>

			{#if visitData.visitRemarks}
				<div class="col-span-full flex flex-col">
					<span class="mb-1 text-xs text-gray-500">Remarks</span>
					<span class="text-sm font-medium text-gray-800">{visitData.visitRemarks}</span>
				</div>
			{/if}
		</div>
	</div>

	<!-- Expandable sections -->
	<div class="border-t border-gray-200">
		<!-- Route Information -->
		<div class="border-b border-gray-200">
			<button
				class="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
				on:click={() => (showRouteInfo = !showRouteInfo)}
			>
				<div class="flex items-center">
					<Map class="mr-2 h-4 w-4 text-gray-500" />
					Route Information
				</div>
				<div>
					{#if showRouteInfo}
						<ChevronDown class="h-4 w-4 text-gray-500" />
					{:else}
						<ChevronRight class="h-4 w-4 text-gray-500" />
					{/if}
				</div>
			</button>

			{#if showRouteInfo}
				<div class="animate-fadeIn px-5 pb-4">
					<div class="mb-4">
						<div class="mt-2 flex flex-wrap items-center gap-2">
							{#if visitData.routePath && visitData.routePath.length > 0}
								{#each visitData.routePath as territory, index}
									<div class="flex items-center gap-2">
										<span class="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600"
											>{territory.level}</span
										>
										<span class="font-medium">{territory.name}</span>
										{#if index < visitData.routePath.length - 1}
											<span class="text-gray-400">→</span>
										{/if}
									</div>
								{/each}
							{:else}
								<div>No route path information available</div>
							{/if}
						</div>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
						<div class="flex flex-col">
							<span class="mb-1 text-xs text-gray-500">Route ID</span>
							<span class="text-sm font-medium text-gray-800"
								>{visitData.routeId || 'Not available'}</span
							>
						</div>

						<div class="flex flex-col">
							<span class="mb-1 text-xs text-gray-500">Off Route?</span>
							<span class="text-sm font-medium text-gray-800"
								>{visitData.isOffRoute !== undefined
									? visitData.isOffRoute
										? 'Yes'
										: 'No'
									: 'Not available'}</span
							>
						</div>

						<div class="flex flex-col">
							<span class="mb-1 text-xs text-gray-500">Distance from Outlet</span>
							<span class="text-sm font-medium text-gray-800"
								>{visitData.distanceFromOutlet !== undefined
									? `${visitData.distanceFromOutlet.toFixed(2)} M`
									: 'Not available'}</span
							>
						</div>
					</div>
				</div>
			{/if}
		</div>

		<!-- DSE Information -->
		<div class="border-b border-gray-200">
			<button
				class="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
				on:click={() => (showDSEInfo = !showDSEInfo)}
			>
				<div class="flex items-center">
					<User class="mr-2 h-4 w-4 text-gray-500" />
					DSE Information
				</div>
				<div>
					{#if showDSEInfo}
						<ChevronDown class="h-4 w-4 text-gray-500" />
					{:else}
						<ChevronRight class="h-4 w-4 text-gray-500" />
					{/if}
				</div>
			</button>

			{#if showDSEInfo && visitData.dseInfo}
				<div class="animate-fadeIn px-5 pb-4">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
						<div class="flex flex-col">
							<span class="mb-1 text-xs text-gray-500">Name</span>
							<span class="text-sm font-medium text-gray-800"
								>{visitData.dseInfo.username || 'Not available'}</span
							>
						</div>

						<div class="flex flex-col">
							<span class="mb-1 text-xs text-gray-500">Email</span>
							<span class="text-sm font-medium text-gray-800"
								>{visitData.dseInfo.email || 'Not available'}</span
							>
						</div>

						<div class="flex flex-col">
							<span class="mb-1 text-xs text-gray-500">Phone</span>
							<span class="text-sm font-medium text-gray-800"
								>{visitData.dseInfo.phoneNumber || 'Not available'}</span
							>
						</div>

						<div class="flex flex-col">
							<span class="mb-1 text-xs text-gray-500">Role</span>
							<span class="text-sm font-medium text-gray-800"
								>{visitData.dseInfo.role || 'Not available'}</span
							>
						</div>

						{#if visitData.dsePath && visitData.dsePath.length > 4}
							<div class="flex flex-col sm:col-span-2">
								<span class="mb-1 text-xs text-gray-500">Reports To</span>
								<span class="text-sm font-medium text-gray-800"
									>{visitData.dsePath[4].username} ({visitData.dsePath[4].role})</span
								>
							</div>
						{/if}
					</div>
				</div>
			{/if}
		</div>

		<!-- DSE Hierarchy -->
		<div class="border-b border-gray-200">
			<button
				class="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
				on:click={() => (showDSEPath = !showDSEPath)}
			>
				<div class="flex items-center">
					<Briefcase class="mr-2 h-4 w-4 text-gray-500" />
					DSE Hierarchy
				</div>
				<div>
					{#if showDSEPath}
						<ChevronDown class="h-4 w-4 text-gray-500" />
					{:else}
						<ChevronRight class="h-4 w-4 text-gray-500" />
					{/if}
				</div>
			</button>

			{#if showDSEPath && visitData.dsePath && visitData.dsePath.length > 0}
				<div class="animate-fadeIn px-5 pb-4">
					<div class="flex flex-col gap-4">
						{#each visitData.dsePath as path}
							<div class="rounded-lg border-l-4 border-gray-500 bg-gray-50 p-3">
								<div class="mb-1 font-bold text-gray-700">{path.role || 'Unknown Role'}</div>
								<div class="mb-1 text-sm">{path.username || 'Unknown User'}</div>
								<div class="text-xs text-gray-500">{path.email || 'No email available'}</div>
							</div>
						{/each}
					</div>
				</div>
			{/if}
		</div>

		<!-- Location Information -->
		<div class="border-b border-gray-200">
			<button
				class="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
				on:click={() => (showLocation = !showLocation)}
			>
				<div class="flex items-center">
					<MapPin class="mr-2 h-4 w-4 text-gray-500" />
					Location Details
				</div>
				<div>
					{#if showLocation}
						<ChevronDown class="h-4 w-4 text-gray-500" />
					{:else}
						<ChevronRight class="h-4 w-4 text-gray-500" />
					{/if}
				</div>
			</button>

			{#if showLocation && visitData.location}
				<div class="animate-fadeIn px-5 pb-4">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div class="flex flex-col">
							<span class="mb-1 text-xs text-gray-500">Latitude</span>
							<span class="text-sm font-medium text-gray-800"
								>{visitData.location.latitude || 'Not available'}</span
							>
						</div>

						<div class="flex flex-col">
							<span class="mb-1 text-xs text-gray-500">Longitude</span>
							<span class="text-sm font-medium text-gray-800"
								>{visitData.location.longitude || 'Not available'}</span
							>
						</div>
					</div>

					{#if visitData.location.latitude && visitData.location.longitude}
						<div class="mt-4 rounded-lg bg-gray-50 p-4 text-center">
							<a
								href={`https://www.google.com/maps?q=${visitData.location.latitude},${visitData.location.longitude}`}
								target="_blank"
								class="inline-block rounded bg-blue-500 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-600"
							>
								View on Google Maps
							</a>
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</div>

<style>
	/* Adding animation for expanding sections - can't be done with just Tailwind */
	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateY(-10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.animate-fadeIn {
		animation: fadeIn 0.3s ease-out;
	}
</style>
