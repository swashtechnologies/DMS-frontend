<script>
	import { handleCreateTenant } from '../viewmodels/TenantManagerViewModel';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import { Building2, Check, Upload, AlertCircle } from 'lucide-svelte';

	export const tenant = {
		name: '',
		status: 'ACTIVE',
		logo: null
	};

	let logoPreview = null;
	let isDragging = false;

	function handleLogoUpload(event) {
		const file = event.target.files[0];
		handleFileSelection(file);
	}

	function handleFileSelection(file) {
		if (file && file.type.startsWith('image/')) {
			tenant.logo = file;
			const reader = new FileReader();
			reader.onload = (e) => {
				logoPreview = e.target.result;
			};
			reader.readAsDataURL(file);
		} else if (file) {
			addToast({
				message: 'Please select a valid image file',
				type: 'error'
			});
		}
	}

	function handleDragOver(event) {
		event.preventDefault();
		isDragging = true;
	}

	function handleDragLeave() {
		isDragging = false;
	}

	function handleDrop(event) {
		event.preventDefault();
		isDragging = false;
		const file = event.dataTransfer.files[0];
		handleFileSelection(file);
	}

	function submitForm(event) {
		event.preventDefault();
		handleCreateTenant(tenant)
			.then(() => {
				addToast({
					message: 'Tenant created successfully',
					type: 'success'
				});
			})
			.catch((error) => {
				addToast({
					message: `Failed to create tenant: ${error.message}`,
					type: 'error'
				});
			});
	}
</script>

<div class="mx-auto mb-4 max-w-md rounded-lg bg-white px-8 pt-6 pb-8 shadow-lg">
	<div class="mb-6 flex items-center justify-center">
		<Building2 size={32} class="text-blue-600" />
		<h2 class="ml-2 text-2xl font-bold text-gray-800">Create New Tenant</h2>
	</div>

	<form on:submit={submitForm} class="space-y-6">
		<!-- Logo Upload -->
		<div>
			<label for="logo" class="mb-2 block text-sm font-bold text-gray-700"> Tenant Logo </label>
			<div
				class="relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-all {isDragging
					? 'border-blue-500 bg-blue-50'
					: 'border-gray-300 hover:border-gray-400'}"
				on:dragover={handleDragOver}
				on:dragleave={handleDragLeave}
				on:drop={handleDrop}
			>
				{#if logoPreview}
					<div class="mb-4 flex justify-center">
						<img
							src={logoPreview}
							alt="Tenant logo preview"
							class="h-24 w-24 rounded-lg object-cover"
						/>
					</div>
					<button
						type="button"
						class="text-xs text-red-500 hover:text-red-700"
						on:click={() => {
							tenant.logo = null;
							logoPreview = null;
						}}
					>
						Remove
					</button>
				{:else}
					<Upload size={32} class="mb-2 text-gray-400" />
					<p class="mb-2 text-sm text-gray-500">
						<span class="font-semibold">Click to upload</span> or drag and drop
					</p>
					<p class="text-xs text-gray-400">SVG, PNG, JPG or GIF (max. 2MB)</p>
				{/if}
				<input
					type="file"
					id="logo"
					accept="image/*"
					on:change={handleLogoUpload}
					class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
				/>
			</div>
		</div>

		<!-- Tenant Name -->
		<div>
			<label for="name" class="mb-2 block text-sm font-bold text-gray-700"> Tenant Name </label>
			<div class="relative">
				<Building2 size={18} class="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
				<input
					type="text"
					id="name"
					bind:value={tenant.name}
					required
					class="w-full appearance-none rounded-lg border border-gray-300 bg-gray-50 px-10 py-3 leading-tight text-gray-700 shadow-sm transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200 focus:outline-none"
					placeholder="Enter tenant name"
				/>
			</div>
		</div>

		<!-- Status -->
		<div>
			<label for="status" class="mb-2 block text-sm font-bold text-gray-700"> Status </label>
			<div class="relative">
				<select
					id="status"
					bind:value={tenant.status}
					class="w-full appearance-none rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 pr-10 leading-tight text-gray-700 shadow-sm transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200 focus:outline-none"
				>
					<option value="ACTIVE">Active</option>
					<option value="INACTIVE">Inactive</option>
				</select>
				<div
					class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700"
				>
					<svg class="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
						<path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
					</svg>
				</div>
				<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
					{#if tenant.status === 'ACTIVE'}
						<Check size={18} class="text-green-500" />
					{:else}
						<AlertCircle size={18} class="text-yellow-500" />
					{/if}
				</div>
			</div>
		</div>

		<!-- Submit Button -->
		<div class="pt-2">
			<button
				type="submit"
				class="w-full rounded-lg bg-blue-600 px-5 py-3 font-bold text-white transition duration-300 ease-in-out hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 focus:outline-none"
			>
				Create Tenant
			</button>
		</div>
	</form>
</div>
