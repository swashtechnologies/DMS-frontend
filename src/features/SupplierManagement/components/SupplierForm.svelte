<script>
	import { createEventDispatcher } from 'svelte';
	import { writable } from 'svelte/store';
	import { onMount } from 'svelte';
	import { Check, Building, Mail, Phone, User, MapPin, Map, X, Briefcase } from 'lucide-svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import {
		handleCreateSupplier,
		handleUpdateSupplier
	} from '../viewmodels/SupplierManagerViewModel';
	import fetchTenants from '../../TenantManagement/services/fetchTenants';

	export let editMode = false;
	export let supplier = {};
	export let formData = writable({
		tenantId: $userStore.tenantId,
		name: '',
		email: '',
		phoneNumber: '',
		primaryContact: '',
		province: '',
		city: '',
		address: ''
	});

	const tenantsList = writable([]);

	let formElement;
	let isSubmitting = false;

	onMount(async () => {
		if (editMode === true && supplier) {
			formData.set(supplier);
		}

		if ($userStore.role == 'ADMIN') {
			const tenants = await fetchTenants(tenants);
			tenantsList.set(tenants.map((t) => ({ value: t._id, label: t.name })));
		}
	});

	const dispatch = createEventDispatcher();

	function closeForm() {
		dispatch('close');
	}

	async function submitForm() {
		isSubmitting = true;

		try {
			if (editMode) {
				await handleUpdateSupplier($formData);
			} else {
				await handleCreateSupplier($formData);
			}
			dispatch('success', {
				message: editMode ? 'Supplier updated successfully' : 'Supplier created successfully'
			});
			closeForm();
		} catch (error) {
			console.error('Error submitting form:', error);
		} finally {
			isSubmitting = false;
		}
	}
</script>

<div class="flex items-center justify-center">
	<div
		class="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl transition-all duration-300"
	>
		<!-- Glass morphism header with blue gradient -->
		<div class="relative bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-6 text-white">
			<div class="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
			<div class="relative flex items-center justify-between">
				<div class="flex items-center gap-3">
					<div class="rounded-full bg-white/20 p-2.5 backdrop-blur-sm">
						{#if editMode}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-6 w-6"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
								/>
							</svg>
						{:else}
							<Briefcase class="h-6 w-6" />
						{/if}
					</div>
					<div>
						<h2 class="text-2xl font-bold">
							{!editMode ? 'Add New Supplier' : 'Edit Supplier Details'}
						</h2>
						<p class="text-sm text-blue-100">Complete all information</p>
					</div>
				</div>

				<button
					on:click={closeForm}
					class="rounded-full bg-white/10 p-2 transition-all duration-200 hover:bg-white/20 focus:ring-2 focus:ring-white/50 focus:outline-none"
				>
					<X size={20} />
				</button>
			</div>
		</div>

		<!-- Form content with glass morphism card design -->
		<div class="bg-gradient-to-b from-gray-50 to-blue-50 px-8 py-6">
			<form bind:this={formElement} on:submit|preventDefault={submitForm} class="space-y-6">
				{#if $userStore.role == 'ADMIN'}
					<!-- Tenant Selection -->

					<div class="form-group">
						<label for="tenantId" class="mb-1.5 block text-sm font-medium text-gray-700">
							Select Tenant <span class="text-red-500">*</span>
						</label>
						<div class="relative">
							<div
								class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-blue-500"
							>
								<Briefcase size={18} />
							</div>
							<select
								id="tenantId"
								bind:value={$formData.tenantId}
								required
								class="w-full rounded-lg border border-gray-300 bg-white py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
							>
								<option value="" disabled selected>Select a tenant</option>
								{#each $tenantsList as tenant}
									<option value={tenant.value}>{tenant.label}</option>
								{/each}
							</select>
						</div>
					</div>
				{/if}
				<!-- Company Information -->
				<div class="transition-all duration-300">
					<div
						class="mb-6 rounded-xl border border-blue-100 bg-white/80 p-6 shadow-sm backdrop-blur-md"
					>
						<h3 class="mb-4 flex items-center gap-2 text-lg font-medium text-blue-800">
							<Building class="text-blue-600" size={20} />
							Company Details
						</h3>

						<div class="space-y-5">
							<!-- Company Name -->
							<div class="form-group">
								<label for="name" class="mb-1.5 block text-sm font-medium text-gray-700">
									Company Name <span class="text-red-500">*</span>
								</label>
								<div class="relative">
									<div
										class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-blue-500"
									>
										<Building size={18} />
									</div>
									<input
										type="text"
										id="name"
										bind:value={$formData.name}
										required
										placeholder="Enter company name"
										class="w-full rounded-lg border border-gray-300 bg-white py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
									/>
								</div>
							</div>

							<!-- Two columns for Email and Phone -->
							<div class="grid grid-cols-1 gap-5 md:grid-cols-2">
								<!-- Email -->
								<div class="form-group">
									<label for="email" class="mb-1.5 block text-sm font-medium text-gray-700">
										Email Address <span class="text-red-500">*</span>
									</label>
									<div class="relative">
										<div
											class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-blue-500"
										>
											<Mail size={18} />
										</div>
										<input
											type="email"
											id="email"
											bind:value={$formData.email}
											required
											placeholder="email@company.com"
											class="w-full rounded-lg border border-gray-300 bg-white py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
										/>
									</div>
								</div>

								<!-- Phone Number -->
								<div class="form-group">
									<label for="phoneNumber" class="mb-1.5 block text-sm font-medium text-gray-700">
										Phone Number <span class="text-red-500">*</span>
									</label>
									<div class="relative">
										<div
											class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-blue-500"
										>
											<Phone size={18} />
										</div>
										<input
											type="tel"
											id="phoneNumber"
											bind:value={$formData.phoneNumber}
											required
											placeholder="+1 (555) 123-4567"
											class="w-full rounded-lg border border-gray-300 bg-white py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
										/>
									</div>
								</div>
							</div>

							<!-- Primary Contact -->
							<div class="form-group">
								<label for="primaryContact" class="mb-1.5 block text-sm font-medium text-gray-700">
									Primary Contact Person
								</label>
								<div class="relative">
									<div
										class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-blue-500"
									>
										<User size={18} />
									</div>
									<input
										type="text"
										id="primaryContact"
										bind:value={$formData.primaryContact}
										placeholder="Contact person's name"
										class="w-full rounded-lg border border-gray-300 bg-white py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
									/>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- Location Information -->
				<div class="transition-all duration-300">
					<div
						class="mb-6 rounded-xl border border-blue-100 bg-white/80 p-6 shadow-sm backdrop-blur-md"
					>
						<h3 class="mb-4 flex items-center gap-2 text-lg font-medium text-blue-800">
							<MapPin class="text-blue-600" size={20} />
							Location Details
						</h3>

						<div class="space-y-5">
							<!-- Two columns for location -->
							<div class="grid grid-cols-1 gap-5 md:grid-cols-2">
								<!-- Province -->
								<div class="form-group">
									<label for="province" class="mb-1.5 block text-sm font-medium text-gray-700">
										Province/State
									</label>
									<div class="relative">
										<div
											class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-blue-500"
										>
											<MapPin size={18} />
										</div>
										<input
											type="text"
											id="province"
											bind:value={$formData.province}
											placeholder="Enter province or state"
											class="w-full rounded-lg border border-gray-300 bg-white py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
										/>
									</div>
								</div>

								<!-- City -->
								<div class="form-group">
									<label for="city" class="mb-1.5 block text-sm font-medium text-gray-700">
										City
									</label>
									<div class="relative">
										<div
											class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-blue-500"
										>
											<MapPin size={18} />
										</div>
										<input
											type="text"
											id="city"
											bind:value={$formData.city}
											placeholder="Enter city"
											class="w-full rounded-lg border border-gray-300 bg-white py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
										/>
									</div>
								</div>
							</div>

							<!-- Address -->
							<div class="form-group">
								<label for="address" class="mb-1.5 block text-sm font-medium text-gray-700">
									Full Address
								</label>
								<div class="relative">
									<div class="absolute top-3 left-0 flex items-start pl-3 text-blue-500">
										<Map size={18} />
									</div>
									<textarea
										id="address"
										bind:value={$formData.address}
										rows="3"
										placeholder="Enter full street address"
										class="w-full rounded-lg border border-gray-300 bg-white py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
									></textarea>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- Required fields note -->
				<div class="text-xs text-gray-500">
					<span class="text-red-500">*</span> Required fields
				</div>

				<!-- Form actions with glass effect -->
				<div
					class="mt-6 flex justify-end gap-3 rounded-xl border border-blue-100 bg-white/50 p-4 backdrop-blur-sm"
				>
					<button
						type="button"
						on:click={closeForm}
						class="rounded-lg border border-gray-300 bg-white px-6 py-3 text-gray-700 transition-all duration-200 hover:bg-gray-50 focus:ring-2 focus:ring-gray-200 focus:outline-none"
					>
						Cancel
					</button>
					<button
						type="submit"
						disabled={isSubmitting}
						class="flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 text-white transition-all duration-200 hover:from-blue-600 hover:to-indigo-700 focus:ring-2 focus:ring-blue-300 focus:outline-none disabled:opacity-70"
					>
						{#if isSubmitting}
							<svg
								class="h-5 w-5 animate-spin"
								xmlns="http://www.w3.org/2000/svg"
								fill="none"
								viewBox="0 0 24 24"
							>
								<circle
									class="opacity-25"
									cx="12"
									cy="12"
									r="10"
									stroke="currentColor"
									stroke-width="4"
								></circle>
								<path
									class="opacity-75"
									fill="currentColor"
									d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
								></path>
							</svg>
							Processing...
						{:else}
							<Check size={20} />
							{!editMode ? 'Create Supplier' : 'Update Supplier'}
						{/if}
					</button>
				</div>
			</form>
		</div>
	</div>
</div>
