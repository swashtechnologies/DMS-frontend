<script>
	import { createEventDispatcher } from 'svelte';
    import fetchUsers from '../../UserManagement/services/fetchUsers';
	import { writable } from 'svelte/store';

	// Props
	export let outlet = {
		_id: null,
		tenantId: null,
		routeId: null,
		stlId: null,
		dseId: null,
		distributorId: null,
		isWholesaleManaged: false,
		channel: '',
		category: '',
		name: '',
		ownerName: '',
		storePicture: '',
		phoneNumber: '',
		location: {
			latitude: '',
			longitude: ''
		},
		documentType: ''
	};

	// Local state for form
	let isLoading = false;
	let errors = {};
	let channelOptions = ['modern_trade', 'traditional_trade', 'horeca', 'other'];
	let categoryOptions = ['Large-SMAT', 'Medium-SMAT', 'Small-SMAT', 'Other'];
	let documentTypeOptions = ['PAN', 'VAT', 'ID', 'Other'];
	let managementOptions = ['Wholesale Managed', 'Distributor Managed'];
	let selectedManagement = outlet.isWholesaleManaged ? 'Wholesale Managed' : 'Distributor Managed';
	let distributorOptions = writable([]); // This would be populated from an API
	let stlOptions = writable([]); // This would be populated from an API

	// Watch for changes to outlet and update management selection
	$: {
		if (outlet) {
			selectedManagement = outlet.isWholesaleManaged ? 'Wholesale Managed' : 'Distributor Managed';
		}
	}

	// Event dispatcher for form actions
	const dispatch = createEventDispatcher();

	// Handle form submission
	function handleSubmit() {
		isLoading = true;
		errors = {};

		// Validate form
		if (!outlet.name) errors.name = 'Outlet name is required';
		if (!outlet.phoneNumber) errors.phoneNumber = 'Phone number is required';
		if (!outlet.channel) errors.channel = 'Channel is required';

		// Additional validation
		if (outlet.phoneNumber && !/^\d{10}$/.test(outlet.phoneNumber)) {
			errors.phoneNumber = 'Phone number must be 10 digits';
		}

		// Set management type
		outlet.isWholesaleManaged = selectedManagement === 'Wholesale Managed';

		// If not wholesale managed, remove stlId and distributorId
		if (!outlet.isWholesaleManaged) {
			delete outlet.stlId;
			delete outlet.distributorId;
		}

		// If there are errors, stop submission
		if (Object.keys(errors).length > 0) {
			isLoading = false;
			return;
		}

		// Dispatch save event with outlet data
		dispatch('save', outlet);

		// Reset loading state (in real app, this would be done after API response)
		setTimeout(() => {
			isLoading = false;
		}, 1000);
	}

	// Handle management type change
	function handleManagementChange() {
		outlet.isWholesaleManaged = selectedManagement === 'Wholesale Managed';

		// If switching to distributor managed, remove wholesale fields
		if (!outlet.isWholesaleManaged) {
			delete outlet.stlId;
			delete outlet.distributorId;
		}
	}

	// Function to handle image upload
	function handleImageUpload(event) {
		const file = event.target.files[0];
		if (!file) return;

		// In a real implementation, you would upload this file to your server
		// and then set the outlet.storePicture to the returned URL

		// For demo purposes, we'll create a local object URL
		const reader = new FileReader();
		reader.onload = (e) => {
			outlet.storePicture = e.target.result;
		};
		reader.readAsDataURL(file);
	}
</script>

<div class="outlet-editor">
	<h2 class="mb-4 text-xl font-bold">
		{outlet._id ? 'Edit Outlet' : 'Create New Outlet'}
	</h2>

	<form on:submit|preventDefault={handleSubmit} class="space-y-4">
		<!-- Management Type -->
		<div class="form-group">
			<label for="managementType" class="block text-sm font-medium text-gray-700"
				>Management Type</label
			>
			<select
				id="managementType"
				bind:value={selectedManagement}
				on:change={handleManagementChange}
				class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
			>
				{#each managementOptions as option}
					<option value={option}>{option}</option>
				{/each}
			</select>
		</div>

		<!-- Wholesale Managed Fields -->
		{#if selectedManagement === 'Wholesale Managed'}
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<!-- STL ID -->
				<div class="form-group">
					<label for="stlId" class="block text-sm font-medium text-gray-700">STL</label>
					<select
						id="stlId"
						bind:value={outlet.stlId}
						class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
					>
						<option value="">Select STL</option>
						{#each stlOptions as stl}
							<option value={stl._id}>{stl.name}</option>
						{/each}
					</select>
					{#if errors.stlId}
						<p class="mt-1 text-xs text-red-500">{errors.stlId}</p>
					{/if}
				</div>

				<!-- Distributor ID -->
				<div class="form-group">
					<label for="distributorId" class="block text-sm font-medium text-gray-700"
						>Distributor</label
					>
					<select
						id="distributorId"
						bind:value={outlet.distributorId}
						class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
					>
						<option value="">Select Distributor</option>
						{#each distributorOptions as distributor}
							<option value={distributor._id}>{distributor.name}</option>
						{/each}
					</select>
					{#if errors.distributorId}
						<p class="mt-1 text-xs text-red-500">{errors.distributorId}</p>
					{/if}
				</div>
			</div>
		{/if}

		<!-- Basic Outlet Info -->
		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<!-- Outlet Name -->
			<div class="form-group">
				<label for="name" class="block text-sm font-medium text-gray-700">Outlet Name*</label>
				<input
					type="text"
					id="name"
					bind:value={outlet.name}
					class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
					placeholder="Enter outlet name"
					required
				/>
				{#if errors.name}
					<p class="mt-1 text-xs text-red-500">{errors.name}</p>
				{/if}
			</div>

			<!-- Owner Name -->
			<div class="form-group">
				<label for="ownerName" class="block text-sm font-medium text-gray-700">Owner Name</label>
				<input
					type="text"
					id="ownerName"
					bind:value={outlet.ownerName}
					class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
					placeholder="Enter owner name"
				/>
			</div>
		</div>

		<!-- Channel & Category -->
		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<!-- Channel -->
			<div class="form-group">
				<label for="channel" class="block text-sm font-medium text-gray-700">Channel*</label>
				<select
					id="channel"
					bind:value={outlet.channel}
					class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
					required
				>
					<option value="">Select Channel</option>
					{#each channelOptions as option}
						<option value={option}
							>{option.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}</option
						>
					{/each}
				</select>
				{#if errors.channel}
					<p class="mt-1 text-xs text-red-500">{errors.channel}</p>
				{/if}
			</div>

			<!-- Category -->
			<div class="form-group">
				<label for="category" class="block text-sm font-medium text-gray-700">Category</label>
				<select
					id="category"
					bind:value={outlet.category}
					class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
				>
					<option value="">Select Category</option>
					{#each categoryOptions as option}
						<option value={option}>{option}</option>
					{/each}
				</select>
			</div>
		</div>

		<!-- Contact Info -->
		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<!-- Phone Number -->
			<div class="form-group">
				<label for="phoneNumber" class="block text-sm font-medium text-gray-700"
					>Phone Number*</label
				>
				<input
					type="tel"
					id="phoneNumber"
					bind:value={outlet.phoneNumber}
					class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
					placeholder="Enter 10-digit phone number"
					pattern="[0-9]{10}"
					required
				/>
				{#if errors.phoneNumber}
					<p class="mt-1 text-xs text-red-500">{errors.phoneNumber}</p>
				{/if}
			</div>

			<!-- Document Type -->
			<div class="form-group">
				<label for="documentType" class="block text-sm font-medium text-gray-700"
					>Document Type</label
				>
				<select
					id="documentType"
					bind:value={outlet.documentType}
					class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
				>
					<option value="">Select Document Type</option>
					{#each documentTypeOptions as option}
						<option value={option}>{option}</option>
					{/each}
				</select>
			</div>
		</div>

		<!-- Location -->
		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<!-- Latitude -->
			<div class="form-group">
				<label for="latitude" class="block text-sm font-medium text-gray-700">Latitude</label>
				<input
					type="text"
					id="latitude"
					bind:value={outlet.location.latitude}
					class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
					placeholder="Enter latitude"
				/>
			</div>

			<!-- Longitude -->
			<div class="form-group">
				<label for="longitude" class="block text-sm font-medium text-gray-700">Longitude</label>
				<input
					type="text"
					id="longitude"
					bind:value={outlet.location.longitude}
					class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
					placeholder="Enter longitude"
				/>
			</div>
		</div>

		<!-- Store Picture -->
		<div class="form-group">
			<label for="storePicture" class="block text-sm font-medium text-gray-700">Store Picture</label
			>
			<div class="mt-1 flex items-center">
				{#if outlet.storePicture}
					<div class="relative">
						<img
							src={outlet.storePicture}
							alt="Store preview"
							class="h-24 w-24 rounded-md object-cover"
						/>
						<button
							type="button"
							class="absolute top-0 right-0 rounded-full bg-red-500 p-1 text-white"
							on:click={() => (outlet.storePicture = '')}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-4 w-4"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M6 18L18 6M6 6l12 12"
								/>
							</svg>
						</button>
					</div>
				{:else}
					<label
						for="file-upload"
						class="cursor-pointer rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
					>
						<span>Upload a file</span>
						<input
							id="file-upload"
							name="file-upload"
							type="file"
							class="sr-only"
							accept="image/*"
							on:change={handleImageUpload}
						/>
					</label>
				{/if}
			</div>
		</div>

		<!-- Form Actions -->
		<div class="flex justify-end space-x-3 border-t pt-4">
			<button
				type="button"
				class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
				on:click={() => dispatch('cancel')}
			>
				Cancel
			</button>
			<button
				type="submit"
				class="rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
				disabled={isLoading}
			>
				{#if isLoading}
					<span class="mr-2 inline-block animate-spin">⟳</span>
					Saving...
				{:else}
					Save Outlet
				{/if}
			</button>
		</div>
	</form>
</div>

<style>
	.outlet-editor {
		@apply mx-auto max-w-3xl rounded-lg bg-white p-6 shadow-md;
	}

	:global(.form-group) {
		@apply mb-4;
	}
</style>
