<script>
	import { onMount, createEventDispatcher } from 'svelte';
	import { writable, get } from 'svelte/store';
	import { Loader2, Upload, User, Building, FileText, Shield } from 'lucide-svelte';

	import {
		isCreatingUser,
		roles,
		tenantsForUserCreation,
		potentialSuperiorsForUserCreation,
		territoriesForUserCreation
	} from '../viewmodels/UserCreateViewModel';

	import {
		fetchTenantsForUserCreation,
		handleCreateUser,
		fetchPotentialSuperiorsForUserCreation,
		fetchTerritoriesForUserCreation
	} from '../viewmodels/UserCreateViewModel';

	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import createAssetUrl from '$lib/createAssetUrl';
	import { listFilteredUsers } from '../viewmodels/UserManagerViewModel';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';

	const dispatch = createEventDispatcher();

	let isSubmitting = false;

	// Local state for form data
	let formData = writable({
		tenantId: $userStore.tenantId,
		username: '',
		email: '',
		phoneNumber: '',
		role: '',
		reportsTo: '',
		territoryIds: [],
		profilePicture: '',
		documentType: '',
		documentNumber: '',
		businessName: '',
		password: 'firstpassword',
		confirmPassword: 'firstpassword'
	});

	async function handleSubmit(event) {
		event.preventDefault();
		isSubmitting = true;
		let data = $formData;

		if (!data.email || !data.username || !data.role) {
			alert('Please fill in all required fields.');
			return;
		}

		if (data.password !== data.confirmPassword) {
			alert('Passwords do not match.');
			return;
		}

		try {
			const result = await handleCreateUser(data);
			if (result == true) {
				addToast({
					type: 'success',
					message: 'User created successfully'
				});
				dispatch('close');
				listFilteredUsers();
				return true;
			}
			throw new Error('User Could not be created!!');
		} catch (error) {
			addToast({
				type: 'error',
				message: error.message
			});
		} finally {
			isSubmitting = false;
		}
	}

	function handleClose() {
		dispatch('close');
	}

	$: if ($formData.role && $formData.tenantId) {
		fetchPotentialSuperiorsForUserCreation($formData.role, $formData.tenantId);
	}

	$: if ($formData.role && $formData.reportsTo) {
		fetchTerritoriesForUserCreation($formData.tenantId, $formData.role, $formData.reportsTo);
	}

	$: if ($formData.role === 'NSM' && $formData.tenantId) {
		fetchTerritoriesForUserCreation($formData.tenantId, $formData.role, null);
	}

	onMount(async () => {
		if ($userStore.role == 'ADMIN') {
			fetchTenantsForUserCreation();
		}
	});
</script>

<div class="mx-auto max-w-[1200px] rounded-xl bg-white p-8 shadow-sm">
	<!-- Header -->
	<div class="mb-8 text-center">
		<h2
			class="bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-3xl font-bold text-transparent"
		>
			Create User Account
		</h2>
		<p class="mt-2 text-sm text-gray-600">Please fill in all the required information</p>
	</div>

	<form on:submit={handleSubmit}>
		<!-- Main Form Grid -->
		<div class="grid grid-cols-1 gap-8 md:grid-cols-2">
			<!-- Left Section -->
			<div class="space-y-6">
				<div class="rounded-lg bg-gray-50 p-6">
					<div class="mb-4 flex items-center">
						<User class="mr-2 h-5 w-5 text-blue-600" />
						<h3 class="text-lg font-semibold text-gray-900">Basic Information</h3>
					</div>

					<div class="space-y-4">
						<!-- Email Field -->
						<div>
							<label for="email" class="mb-1 block text-sm font-medium text-gray-700">Email</label>
							<input
								id="email"
								type="email"
								class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
								placeholder="Enter your Email"
								bind:value={$formData.email}
							/>
						</div>

						<!-- Username Field -->
						<div>
							<label for="username" class="mb-1 block text-sm font-medium text-gray-700"
								>Username</label
							>
							<input
								id="username"
								type="text"
								class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
								placeholder="Enter your Username"
								bind:value={$formData.username}
							/>
						</div>

						<!-- Phone Number Field -->
						<div>
							<label for="phoneNumber" class="mb-1 block text-sm font-medium text-gray-700"
								>Phone Number</label
							>
							<input
								id="phoneNumber"
								type="tel"
								class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
								placeholder="Enter your Phone Number"
								bind:value={$formData.phoneNumber}
							/>
						</div>
					</div>
				</div>

				<div class="rounded-lg bg-gray-50 p-6">
					<div class="mb-4 flex items-center">
						<Building class="mr-2 h-5 w-5 text-blue-600" />
						<h3 class="text-lg font-semibold text-gray-900">Organization Details</h3>
					</div>

					<div class="space-y-4">
						<!-- Tenant Select -->
						{#if $userStore.role == 'ADMIN'}
							<div>
								<label for="tenant" class="mb-1 block text-sm font-medium text-gray-700"
									>Tenant</label
								>
								<select
									id="tenant"
									class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
									bind:value={$formData.tenantId}
								>
									<option value="">Select Tenant</option>
									{#each $tenantsForUserCreation as tenant}
										<option value={tenant._id}>{tenant.name}</option>
									{/each}
								</select>
							</div>
						{/if}

						<!-- Role Select -->
						{#if $formData.tenantId}
							<div>
								<label for="role" class="mb-1 block text-sm font-medium text-gray-700">Role</label>
								<select
									id="role"
									class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
									bind:value={$formData.role}
								>
									<option value="">Select Role</option>
									{#each $roles as role}
										<option value={role.value}>{role.label}</option>
									{/each}
								</select>
							</div>
						{/if}

						<!-- Supervisor Select -->
						{#if $formData.role && $formData.role !== 'NSM'}
							<div>
								<label for="supervisor" class="mb-1 block text-sm font-medium text-gray-700"
									>Supervisor</label
								>
								<select
									id="supervisor"
									class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
									bind:value={$formData.reportsTo}
								>
									<option value="">Select Supervisor</option>
									{#each $potentialSuperiorsForUserCreation as superior}
										<option value={superior._id}>{superior.username}</option>
									{/each}
								</select>
							</div>
						{/if}

						<!-- Territory Select -->
						{#if $formData.reportsTo || $formData.role === 'NSM'}
							<div class="w-full">
								<label for="territory" class="mb-2 block text-sm font-semibold text-gray-700">
									Territory
								</label>

								{#if $formData.role !== 'NSM'}
									<!-- Multi-select dropdown -->
									<select
										id="territory"
										class="w-full appearance-none rounded-lg border border-gray-300 px-4 py-2 text-gray-900 transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
										multiple
										on:change={(e) => {
											// Manually handle multi-select for objects
											const selectedOptions = Array.from(e.target.selectedOptions, (option) => {
												// Find the full territory object
												const territory = $territoriesForUserCreation.find(
													(t) => t._id === option.value
												);
												return territory._id;
											});
											console.log(selectedOptions);
											$formData.territoryIds = selectedOptions;
										}}
									>
										{#each $territoriesForUserCreation.length > 0 ? $territoriesForUserCreation : $formData.territoryIds as territory}
											<option
												value={territory._id}
												selected={$formData.territoryIds &&
													$formData.territoryIds.some((t) => t._id === territory._id)}
											>
												{territory.name}
											</option>
										{/each}
									</select>
								{:else}
									<!-- Single-select dropdown -->
									<select
										id="territory"
										class="w-full appearance-none rounded-lg border border-gray-300 px-4 py-2 text-gray-900 transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
										on:change={(e) => {
											$formData.territoryIds = [e.target.value];
										}}
									>
										<option value="">Select Territory</option>
										{#each $territoriesForUserCreation as territory}
											<option value={territory._id}>{territory.name}</option>
										{/each}
									</select>
								{/if}
							</div>
						{/if}
					</div>
				</div>
			</div>

			<!-- Right Section -->
			<div class="space-y-6">
				<div class="rounded-lg bg-gray-50 p-6">
					<div class="mb-4 flex items-center">
						<Upload class="mr-2 h-5 w-5 text-blue-600" />
						<h3 class="text-lg font-semibold text-gray-900">Profile Picture</h3>
					</div>

					<div class="flex items-center justify-center">
						<label
							for="profile-picture"
							class="flex h-32 w-32 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100"
						>
							{#if $formData.profilePicture}
								<div class="h-full w-full overflow-hidden rounded-full">
									<img
										id="profile-preview"
										src={typeof $formData.profilePicture === 'string'
											? createAssetUrl($formData.profilePicture)
											: $formData.profilePicture instanceof File
												? URL.createObjectURL($formData.profilePicture)
												: ''}
										alt="Profile preview"
										class="h-full w-full object-cover"
									/>
								</div>
							{:else}
								<User class="mb-2 h-8 w-8 text-gray-400" />
								<p class="text-xs text-gray-500">Upload Photo</p>
							{/if}
							<input
								id="profile-picture"
								type="file"
								class="hidden"
								accept="image/*"
								on:change={(e) => {
									const selectedFile = e.target.files[0];
									if (selectedFile) {
										// Store the file directly for upload
										$formData.profilePicture = selectedFile;

										// For preview only
										const reader = new FileReader();
										reader.onload = () => {
											// This is just for the preview
											const previewEl = document.getElementById('profile-preview');
											if (previewEl) previewEl.src = reader.result;
										};
										reader.readAsDataURL(selectedFile);
									}
								}}
							/>
						</label>
					</div>
				</div>

				<div class="rounded-lg bg-gray-50 p-6">
					<div class="mb-4 flex items-center">
						<FileText class="mr-2 h-5 w-5 text-blue-600" />
						<h3 class="text-lg font-semibold text-gray-900">Verification Documents</h3>
					</div>

					<div class="space-y-4">
						<!-- Document Type Select -->
						<div>
							<label for="document-type" class="mb-1 block text-sm font-medium text-gray-700"
								>Document Type</label
							>
							<select
								id="document-type"
								class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
								bind:value={$formData.documentType}
							>
								<option value="">Select Document Type</option>
								{#if $formData.role === 'DIST'}
									<option value="PAN">Pan Number</option>
									<option value="VAT">Vat Number</option>
								{:else}
									<option value="CITIZENSHIP">Citizenship</option>
									<option value="PASSPORT">Passport</option>
									<option value="DRIVING_LICENSE">Driving License</option>
								{/if}
							</select>
						</div>

						<!-- Document Number Field -->
						{#if $formData.documentType}
							<div>
								<label for="document-number" class="mb-1 block text-sm font-medium text-gray-700"
									>Document Number</label
								>
								<input
									id="document-number"
									type="text"
									class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
									placeholder="Enter your Document Number"
									bind:value={$formData.documentNumber}
								/>
							</div>
						{/if}

						<!-- Company Name Field -->
						{#if $formData.role === 'DIST'}
							<div>
								<label for="company-name" class="mb-1 block text-sm font-medium text-gray-700"
									>Company Name</label
								>
								<input
									id="company-name"
									type="text"
									class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
									placeholder="Enter your Company Name"
									bind:value={$formData.businessName}
								/>
							</div>
						{/if}
					</div>
				</div>

				<!-- Security Section - Only for Create Form -->

				<div class="rounded-lg bg-gray-50 p-6">
					<div class="mb-4 flex items-center">
						<Shield class="mr-2 h-5 w-5 text-blue-600" />
						<h3 class="text-lg font-semibold text-gray-900">Security</h3>
					</div>

					<div class="space-y-4">
						<!-- Password Field -->
						<div>
							<label for="password" class="mb-1 block text-sm font-medium text-gray-700"
								>Password</label
							>
							<input
								id="password"
								type="password"
								class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
								placeholder="Enter Password"
								bind:value={$formData.password}
								required={!$formData._id}
							/>
						</div>

						<!-- Confirm Password Field -->
						<div>
							<label for="confirm-password" class="mb-1 block text-sm font-medium text-gray-700"
								>Confirm Password</label
							>
							<input
								id="confirm-password"
								type="password"
								class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
								placeholder="Confirm Password"
								bind:value={$formData.confirmPassword}
								required={!$formData._id}
							/>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Action Buttons -->
		<div class="mt-8 flex items-center justify-end gap-3 border-t pt-6">
			<button
				type="button"
				class="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all duration-200 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				on:click={handleClose}
			>
				Cancel
			</button>
			<button
				type="submit"
				class="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:opacity-50"
				disabled={$isCreatingUser || isSubmitting}
			>
				{#if $isCreatingUser || isSubmitting}
					<Loader2 class="mr-2 h-4 w-4 animate-spin" />
				{/if}
				Create User Account
			</button>
		</div>
	</form>
</div>
