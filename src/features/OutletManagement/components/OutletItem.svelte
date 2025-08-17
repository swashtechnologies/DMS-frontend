<script>
	import {
		ChevronDown,
		ChevronUp,
		Store,
		MapPin,
		Phone,
		Mail,
		User,
		Tag,
		FileText,
		Edit,
		Trash,
		Settings2,
		Users,
		Building,
		Map,
		FileCheck
	} from 'lucide-svelte';
	import createAssetUrl from '$lib/createAssetUrl';
	import getDSEByRouteId from '../services/getDSEByRouteId';
	import updateOutletData from '../services/updateOutletData';
	import { addToast } from '$lib/viewmodels/ToastViewModel';

	// Props
	export let outlet = {};
	export let onEdit = () => {}; // Default no-op function
	export let onDelete = () => {}; // Default no-op function

	// State
	let expanded = false;
	let showDeleteConfirm = false;

	// Toggle expansion
	function toggleExpand() {
		expanded = !expanded;
	}

	// Format phone number for display
	function formatPhoneNumber(phone) {
		if (!phone) return '';
		return phone.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
	}

	// Format date
	function formatDate(dateString) {
		if (!dateString) return '';
		const date = new Date(dateString);
		return new Intl.DateTimeFormat('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		}).format(date);
	}

	// Handle delete with confirmation
	function handleDelete() {
		if (showDeleteConfirm) {
			onDelete(outlet);
			showDeleteConfirm = false;
		} else {
			showDeleteConfirm = true;
		}
	}

	async function handleAdjust() {
		try {
			const response = await getDSEByRouteId(outlet.route._id, outlet.tenantId);
			console.log('Fetched DSE to Adjust ', response);
			if (!response.success) {
				throw Error('DSE Not found');
			}

			// Create a copy of the original outlet data and only update what's needed
			const updatedData = {
				_id: outlet._id,
				dseId: response.data._id,
				isWholesaleManaged: false,
				tenantId: outlet.tenantId,
				routeId: outlet.route._id,
				distributorId: outlet.distributorId,
				channel: outlet.channel,
				category: outlet.category,
				name: outlet.category,
				ownerName: outlet.ownerName,
				storePicture: outlet.storePicture,
				email: outlet.email,
				phoneNumber: outlet.phoneNumber,
				location: {
					latitude: outlet.location.latitude,
					longitude: outlet.location.longitude
				},
				documentType: outlet.documentType,
				documentNumber: outlet.documentNumber
			};

			const updateResponse = await updateOutletData(updatedData);
			if (updateResponse.success) {
				addToast({ message: 'Outlet updated successfully', type: 'success' });
			} else {
				throw Error('Failed to update outlet');
			}
		} catch (error) {
			console.error(error);
			addToast({ message: error.message || 'Failed to adjust outlet', type: 'error' });
		}
	}

	// Cancel delete
	function cancelDelete() {
		showDeleteConfirm = false;
	}

	// Helper function to get route path as string
	function getRoutePathString(routePath) {
		if (!routePath || !Array.isArray(routePath) || routePath.length === 0) {
			return 'No location data';
		}
		return routePath.map((path) => path.name).join(' > ');
	}

	// Format the coordinates into a Google Maps link
	function getGoogleMapsLink(location) {
		if (!location || !location.latitude || !location.longitude) return null;
		return `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
	}

	// Capitalize first letter of each word
	function capitalize(str) {
		if (!str) return '';
		return str.replace(/\b\w/g, (l) => l.toUpperCase());
	}
</script>

<div
	class="mb-4 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md transition-all duration-300"
>
	<!-- Basic Info - Always Visible -->
	<div class="flex items-center justify-between p-4">
		<div class="flex items-center space-x-3">
			{#if outlet.storePicture}
				<img
					src={createAssetUrl(outlet.storePicture)}
					alt={outlet.name}
					class="h-12 w-12 rounded-full object-cover"
				/>
			{:else}
				<div class="flex h-12 w-12 items-center justify-center rounded-full bg-gray-200">
					<Store class="text-gray-500" size={20} />
				</div>
			{/if}

			<div>
				<h3 class="text-lg font-semibold text-gray-800">{outlet.name || 'Unnamed Outlet'}</h3>
				<div class="flex items-center space-x-2 text-sm text-gray-600">
					<span>Created: {formatDate(outlet.createdAt)}</span>
					<span>•</span>
					<span class="flex items-center">
						<Tag size={14} class="mr-1 text-gray-500" />
						{capitalize(outlet.channel || '')} / {outlet.category || 'Uncategorized'}
					</span>
				</div>
			</div>
		</div>

		<div class="flex items-center space-x-3">
			<span
				class={`rounded-full px-2 py-1 text-xs font-medium ${outlet.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
			>
				{outlet.active ? 'Active' : 'Inactive'}
			</span>

			{#if outlet.isWholesaleManaged}
				<span class="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
					Wholesale Managed
				</span>
			{/if}

			{#if !showDeleteConfirm}
				<div class="flex space-x-2">
					<button
						on:click={() => onEdit(outlet)}
						class="p-1 text-blue-600 hover:text-blue-800 focus:outline-none"
						title="Edit outlet"
					>
						<Edit size={18} />
					</button>

					<button
						class="p-1 text-gray-400 hover:text-gray-700 focus:outline-none"
						on:click={handleAdjust}
						title="Adjust DSE assignment"
					>
						<Settings2 size={18} />
					</button>

					<button
						on:click={handleDelete}
						class="p-1 text-red-600 hover:text-red-800 focus:outline-none"
						title="Delete outlet"
					>
						<Trash size={18} />
					</button>

					<button
						on:click={toggleExpand}
						class="p-1 text-gray-400 hover:text-gray-700 focus:outline-none"
						title={expanded ? 'Hide details' : 'Show details'}
					>
						{#if expanded}
							<ChevronUp size={18} />
						{:else}
							<ChevronDown size={18} />
						{/if}
					</button>
				</div>
			{:else}
				<div class="flex items-center space-x-2">
					<span class="text-sm text-red-600">Confirm delete?</span>
					<button
						on:click={handleDelete}
						class="rounded-md bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700"
					>
						Yes
					</button>
					<button
						on:click={cancelDelete}
						class="rounded-md bg-gray-200 px-2 py-1 text-xs text-gray-800 hover:bg-gray-300"
					>
						No
					</button>
				</div>
			{/if}
		</div>
	</div>

	<!-- Expanded Details -->
	{#if expanded}
		<div class="grid grid-cols-1 gap-4 border-t border-gray-200 bg-gray-50 p-4 md:grid-cols-2">
			<!-- Owner Information -->
			<div class="space-y-3">
				<h4 class="flex items-center text-sm font-medium text-gray-700 uppercase">
					<User size={16} class="mr-1 text-gray-500" />
					Owner Information
				</h4>

				<div class="rounded-lg bg-white p-3 shadow-sm">
					<div class="flex items-center space-x-2">
						<User size={16} class="text-gray-500" />
						<span class="text-sm text-gray-700">{outlet.ownerName || 'No owner name'}</span>
					</div>

					<div class="mt-2 flex items-center space-x-2">
						<Phone size={16} class="text-gray-500" />
						<span class="text-sm text-gray-700"
							>{formatPhoneNumber(outlet.phoneNumber) || 'No phone number'}</span
						>
					</div>

					{#if outlet.email}
						<div class="mt-2 flex items-center space-x-2">
							<Mail size={16} class="text-gray-500" />
							<span class="text-sm text-gray-700">{outlet.email}</span>
						</div>
					{/if}

					{#if outlet.documentType}
						<div class="mt-2 flex items-center space-x-2">
							<FileCheck size={16} class="text-gray-500" />
							<span class="text-sm text-gray-700">Document: {outlet.documentType}</span>
						</div>
					{/if}
				</div>
			</div>

			<!-- Location Information -->
			<div class="space-y-3">
				<h4 class="flex items-center text-sm font-medium text-gray-700 uppercase">
					<MapPin size={16} class="mr-1 text-gray-500" />
					Location Information
				</h4>

				<div class="rounded-lg bg-white p-3 shadow-sm">
					{#if outlet.location && outlet.location.latitude && outlet.location.longitude}
						<div class="flex items-center space-x-2">
							<Map size={16} class="text-gray-500" />
							<span class="text-sm text-gray-700">
								<a
									href={getGoogleMapsLink(outlet.location)}
									target="_blank"
									rel="noopener noreferrer"
									class="text-blue-600 hover:underline"
								>
									{outlet.location.latitude}, {outlet.location.longitude}
								</a>
							</span>
						</div>
					{/if}

					{#if outlet.routePath && outlet.routePath.length > 0}
						<div class="mt-2 flex items-start space-x-2">
							<MapPin size={16} class="mt-1 text-gray-500" />
							<div class="flex flex-col">
								<span class="text-sm font-medium text-gray-700">Location Path:</span>
								<span class="text-sm text-gray-700">{getRoutePathString(outlet.routePath)}</span>
							</div>
						</div>
					{/if}

					{#if outlet.route}
						<div class="mt-2 flex items-center space-x-2">
							<MapPin size={16} class="text-gray-500" />
							<span class="text-sm text-gray-700"
								>Route: {outlet.route.name || 'Unnamed Route'}</span
							>
						</div>
					{/if}
				</div>
			</div>

			<!-- DSE Information -->
			<div class="space-y-3">
				<h4 class="flex items-center text-sm font-medium text-gray-700 uppercase">
					<Users size={16} class="mr-1 text-gray-500" />
					DSE Information
				</h4>

				<div class="rounded-lg bg-white p-3 shadow-sm">
					{#if outlet.dse}
						<div class="flex items-center space-x-2">
							<User size={16} class="text-gray-500" />
							<span class="text-sm text-gray-700">
								{outlet.dse.username} ({outlet.dse.role})
							</span>
						</div>
					{:else}
						<div class="flex items-center space-x-2">
							<User size={16} class="text-gray-500" />
							<span class="text-sm text-gray-500 italic">No DSE assigned</span>
						</div>
					{/if}
				</div>
			</div>

			<!-- Business Information -->
			<div class="space-y-3">
				<h4 class="flex items-center text-sm font-medium text-gray-700 uppercase">
					<Building size={16} class="mr-1 text-gray-500" />
					Business Information
				</h4>

				<div class="rounded-lg bg-white p-3 shadow-sm">
					<div class="flex items-center space-x-2">
						<Tag size={16} class="text-gray-500" />
						<span class="text-sm text-gray-700"
							>Channel: {capitalize(outlet.channel || 'Not specified')}</span
						>
					</div>

					<div class="mt-2 flex items-center space-x-2">
						<Store size={16} class="text-gray-500" />
						<span class="text-sm text-gray-700"
							>Category: {outlet.category || 'Not categorized'}</span
						>
					</div>

					<div class="mt-2 flex items-center space-x-2">
						<FileText size={16} class="text-gray-500" />
						<span class="text-sm text-gray-700">ID: {outlet._id}</span>
					</div>
				</div>
			</div>

			<!-- DSE Path Information -->
			{#if outlet.dsePath && outlet.dsePath.length > 0}
				<div class="col-span-1 space-y-3 md:col-span-2">
					<h4 class="flex items-center text-sm font-medium text-gray-700 uppercase">
						<Users size={16} class="mr-1 text-gray-500" />
						Management Hierarchy
					</h4>

					<div class="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-5">
						{#each outlet.dsePath as manager}
							<div class="rounded-md bg-white p-3 shadow-sm">
								<p class="text-xs text-gray-500">{manager.role}</p>
								<p class="truncate text-sm font-medium">{manager.username}</p>
							</div>
						{/each}
					</div>
				</div>
			{/if}
		</div>
	{/if}
</div>
