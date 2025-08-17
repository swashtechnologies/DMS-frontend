<!-- HierarchyOutletCard.svelte -->
<script>
	import {
		Building2,
		MapPin,
		Tag,
		ShoppingBag,
		Phone,
		Mail,
		Clock,
		User,
		Map,
		FileText,
		ChevronDown,
		Route,
		Users,
		CheckCircle
	} from 'lucide-svelte';
    import createAssetUrl from '$lib/createAssetUrl';

	export let outlet;

	// Derived values
	$: address = outlet.routePath
		? outlet.routePath.map((path) => path.name).join(', ')
		: 'No address available';
	$: isActive = outlet.active === true;
	$: statusText = isActive ? 'Active' : 'Inactive';
	$: statusColor = isActive ? 'emerald' : 'gray';
	$: formattedDate = outlet.createdAt
		? new Date(outlet.createdAt).toLocaleDateString('en-US', {
				year: 'numeric',
				month: 'short',
				day: 'numeric'
			})
		: 'Unknown';

	// Toggle sections
	let showDsePath = false;
	let showLocation = false;
</script>

<div
	class="overflow-hidden rounded-lg border border-gray-200 bg-white transition-all duration-300 hover:shadow-lg"
>
	<div class="p-5">
		<!-- Header with Store Image -->
		<div class="flex items-start">
			<div class="flex-shrink-0">
				{#if outlet.storePicture}
					<div class="h-16 w-16 overflow-hidden rounded-lg bg-gray-100">
						<img src={createAssetUrl(outlet.storePicture)} alt={outlet.name} class="h-full w-full object-cover" />
					</div>
				{:else}
					<div
						class="flex h-16 w-16 items-center justify-center rounded-lg bg-blue-100 text-blue-600"
					>
						<Building2 class="h-8 w-8" />
					</div>
				{/if}
			</div>

			<div class="ml-4 flex-1">
				<div class="flex items-start justify-between">
					<div>
						<h3 class="text-lg font-semibold text-gray-900">
							{outlet.name || 'Unknown Outlet'}
						</h3>
						<p class="mt-1 flex items-center text-sm text-gray-500">
							<Tag class="mr-1 h-3.5 w-3.5" />
							ID: {outlet._id || 'Unknown ID'}
						</p>
					</div>
					<span
						class={`rounded-full bg-${statusColor}-50 px-3 py-1 text-xs font-medium text-${statusColor}-600 flex items-center`}
					>
						<CheckCircle class="mr-1 h-3 w-3" />
						{statusText}
					</span>
				</div>
			</div>
		</div>

		<!-- Primary Info -->
		<div class="mt-5 border-t border-gray-100 pt-4">
			<div class="grid grid-cols-1 gap-x-6 gap-y-3 md:grid-cols-2">
				<div class="flex items-center text-sm text-gray-700">
					<div class="mr-2 rounded-md bg-blue-50 p-1.5">
						<ShoppingBag class="h-4 w-4 text-blue-600" />
					</div>
					<div>
						<span class="text-gray-500">Category:</span>
						{outlet.category ? outlet.category.replace(/_/g, ' ') : 'Unknown'}
					</div>
				</div>

				<div class="flex items-center text-sm text-gray-700">
					<div class="mr-2 rounded-md bg-purple-50 p-1.5">
						<Tag class="h-4 w-4 text-purple-600" />
					</div>
					<div>
						<span class="text-gray-500">Channel:</span>
						{outlet.channel ? outlet.channel.replace(/_/g, ' ') : 'Unknown'}
					</div>
				</div>

				<div class="flex items-center text-sm text-gray-700">
					<div class="mr-2 rounded-md bg-amber-50 p-1.5">
						<User class="h-4 w-4 text-amber-600" />
					</div>
					<div>
						<span class="text-gray-500">Owner:</span>
						{outlet.ownerName || 'Unknown'}
					</div>
				</div>

				<div class="flex items-center text-sm text-gray-700">
					<div class="mr-2 rounded-md bg-red-50 p-1.5">
						<Route class="h-4 w-4 text-red-600" />
					</div>
					<div>
						<span class="text-gray-500">Route:</span>
						{outlet.route?.name || 'Not Assigned'}
					</div>
				</div>

				<div class="flex items-center text-sm text-gray-700">
					<div class="mr-2 rounded-md bg-green-50 p-1.5">
						<Phone class="h-4 w-4 text-green-600" />
					</div>
					<div>
						<span class="text-gray-500">Phone:</span>
						{outlet.phoneNumber || 'Not Available'}
					</div>
				</div>

				<div class="flex items-center text-sm text-gray-700">
					<div class="mr-2 rounded-md bg-indigo-50 p-1.5">
						<Mail class="h-4 w-4 text-indigo-600" />
					</div>
					<div>
						<span class="text-gray-500">Email:</span>
						{outlet.email || 'Not Available'}
					</div>
				</div>

				<div class="flex items-center text-sm text-gray-700">
					<div class="mr-2 rounded-md bg-orange-50 p-1.5">
						<FileText class="h-4 w-4 text-orange-600" />
					</div>
					<div>
						<span class="text-gray-500">{outlet.documentType || 'Document'}:</span>
						{outlet.documentNumber || 'Not Available'}
					</div>
				</div>

				<div class="flex items-center text-sm text-gray-700">
					<div class="mr-2 rounded-md bg-teal-50 p-1.5">
						<Clock class="h-4 w-4 text-teal-600" />
					</div>
					<div>
						<span class="text-gray-500">Created:</span>
						{formattedDate}
					</div>
				</div>
			</div>
		</div>

		<!-- Address Section -->
		<div class="mt-4">
			<div class="flex items-start text-sm text-gray-700">
				<div class="mt-0.5 mr-2 rounded-md bg-rose-50 p-1.5">
					<MapPin class="h-4 w-4 text-rose-600" />
				</div>
				<div class="flex-1">
					<span class="text-gray-500">Address:</span>
					{address}
				</div>
			</div>
		</div>

		<!-- Collapsible Location Section -->
		{#if outlet.location}
			<div class="mt-3">
				<button
					class="flex w-full items-center justify-between text-sm text-gray-700 transition-colors duration-200 hover:text-blue-600"
					on:click={() => (showLocation = !showLocation)}
				>
					<div class="flex items-center">
						<div class="mr-2 rounded-md bg-cyan-50 p-1.5">
							<Map class="h-4 w-4 text-cyan-600" />
						</div>
						<span>Location Details</span>
					</div>
					<ChevronDown
						class={`h-4 w-4 transition-transform duration-300 ${showLocation ? 'rotate-180' : ''}`}
					/>
				</button>

				{#if showLocation}
					<div class="mt-2 ml-8 space-y-1 border-l-2 border-cyan-200 pl-2 text-sm text-gray-600">
						<div>Latitude: {outlet.location.latitude || 'N/A'}</div>
						<div>Longitude: {outlet.location.longitude || 'N/A'}</div>
					</div>
				{/if}
			</div>
		{/if}

		<!-- Collapsible DSE Section -->
		{#if outlet.dse || (outlet.dsePath && outlet.dsePath.length > 0)}
			<div class="mt-3">
				<button
					class="flex w-full items-center justify-between text-sm text-gray-700 transition-colors duration-200 hover:text-blue-600"
					on:click={() => (showDsePath = !showDsePath)}
				>
					<div class="flex items-center">
						<div class="mr-2 rounded-md bg-violet-50 p-1.5">
							<Users class="h-4 w-4 text-violet-600" />
						</div>
						<span>Team Structure</span>
					</div>
					<ChevronDown
						class={`h-4 w-4 transition-transform duration-300 ${showDsePath ? 'rotate-180' : ''}`}
					/>
				</button>

				{#if showDsePath}
					<div class="mt-2 ml-8 border-l-2 border-violet-200 pl-2 text-sm">
						{#if outlet.dse}
							<div class="text-gray-700">
								<span class="font-medium">{outlet.dse.role || 'DSE'}:</span>
								{outlet.dse.username}
							</div>
						{/if}

						{#if outlet.dsePath && outlet.dsePath.length > 0}
							<div class="mt-1 space-y-1">
								{#each outlet.dsePath as pathItem}
									<div class="text-gray-600">
										<span class="font-medium">{pathItem.role}:</span>
										{pathItem.username}
									</div>
								{/each}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>

	<!-- Wholesale flag badge -->
	{#if outlet.isWholesaleManaged}
		<div class="absolute top-3 right-3 rounded bg-blue-600 px-2 py-1 text-xs font-bold text-white">
			Wholesale Managed
		</div>
	{/if}
</div>
