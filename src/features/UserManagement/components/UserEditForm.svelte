<script>
	import { onMount, createEventDispatcher, tick } from 'svelte';
	import { writable, derived } from 'svelte/store';
	import { Loader2, Upload, User, Building, FileText } from 'lucide-svelte';

	// Import ViewModels and functions
	import {
		roles,
		tenantsForUserEdit,
		isEditingUser,
		potentialSuperiorsForUserEdit,
		territoriesForUserEdit,
		fetchTenantsForUserEdit,
		handleUpdateUser,
		fetchPotentialSuperiorsForUserEdit,
		fetchTerritoriesForUserEdit
	} from '../viewmodels/UserEditViewModel';

	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import createAssetUrl from '$lib/createAssetUrl';
	import { listFilteredUsers } from '../viewmodels/UserManagerViewModel';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';

	const dispatch = createEventDispatcher();

	export let user = {}; // Passed as a prop

	// Helper function to safely get _id
	const getId = (obj) => obj?._id || '';

	// Create initial form data structure
	const createInitialFormData = (userData = {}) => ({
		_id: userData._id || '',
		tenantId: getId(userData.tenantId) || $userStore.tenantId || '',
		username: userData.username || '',
		email: userData.email || '',
		phoneNumber: userData.phoneNumber || '',
		role: userData.role || '',
		reportsTo: getId(userData.reportsTo) || '',
		territoryIds: Array.isArray(userData.territoryIds)
			? userData.territoryIds.map(getId).filter(Boolean)
			: [],
		profilePicture: userData.profilePicture || null,
		documentType: userData.documentType || '',
		documentNumber: userData.documentNumber || '',
		businessName: userData.businessName || ''
	});

	// Local store for form data
	let formData = writable(createInitialFormData());

	// Derived stores for better reactivity
	const tenantId = derived(formData, ($formData) => $formData.tenantId);
	const role = derived(formData, ($formData) => $formData.role);
	const reportsTo = derived(formData, ($formData) => $formData.reportsTo);
	const documentType = derived(formData, ($formData) => $formData.documentType);

	// Track previous values to detect actual changes
	let previousValues = {
		tenantId: '',
		role: '',
		reportsTo: '',
		documentType: ''
	};

	// Computed profile picture source
	const profilePicSrc = derived(formData, ($formData) => {
		const pic = $formData.profilePicture;
		if (typeof pic === 'string') {
			if (pic.startsWith('data:image')) {
				return pic; // New preview (Base64)
			} else if (pic) {
				return createAssetUrl(pic); // Existing path
			}
		}
		return null;
	});

	// Initialize form data when user prop changes
	$: if (user?._id && user._id !== $formData._id) {
		console.log('User prop changed, updating form data for:', user.username);
		const newFormData = createInitialFormData(user);
		formData.set(newFormData);

		// Update previous values to prevent unnecessary reactions
		previousValues = {
			tenantId: newFormData.tenantId,
			role: newFormData.role,
			reportsTo: newFormData.reportsTo,
			documentType: newFormData.documentType
		};

		// Clear dependent data
		potentialSuperiorsForUserEdit.set([]);
		territoriesForUserEdit.set([]);
	}

	// React to tenant changes
	$: if ($tenantId !== previousValues.tenantId && previousValues.tenantId !== '') {
		console.log('Tenant changed, resetting dependent fields');
		formData.update((data) => ({
			...data,
			role: '',
			reportsTo: '',
			territoryIds: []
		}));
		potentialSuperiorsForUserEdit.set([]);
		territoriesForUserEdit.set([]);
		previousValues.tenantId = $tenantId;
	}

	// React to role changes
	$: if ($role !== previousValues.role && previousValues.role !== '') {
		console.log('Role changed, resetting dependent fields');
		formData.update((data) => ({
			...data,
			reportsTo: '',
			territoryIds: []
		}));
		territoriesForUserEdit.set([]);
		previousValues.role = $role;
	}

	// Fetch potential superiors when tenant and role are available
	$: if ($role && $tenantId) {
		console.log('Fetching superiors for role:', $role, 'tenant:', $tenantId);
		fetchPotentialSuperiorsForUserEdit($role, $tenantId);
	} else if ($potentialSuperiorsForUserEdit.length > 0) {
		potentialSuperiorsForUserEdit.set([]);
	}

	// React to supervisor changes (for non-NSM roles)
	$: if (
		$reportsTo !== previousValues.reportsTo &&
		$role !== 'NSM' &&
		previousValues.reportsTo !== ''
	) {
		console.log('Supervisor changed, resetting territories');
		formData.update((data) => ({
			...data,
			territoryIds: []
		}));
		previousValues.reportsTo = $reportsTo;
	}

	// Fetch territories when conditions are met
	$: if ($tenantId && $role && ($reportsTo || $role === 'NSM')) {
		console.log(
			'Fetching territories for tenant:',
			$tenantId,
			'role:',
			$role,
			'reportsTo:',
			$reportsTo
		);
		fetchTerritoriesForUserEdit($tenantId, $role, $reportsTo);
	} else if ($territoriesForUserEdit.length > 0) {
		territoriesForUserEdit.set([]);
	}

	// Handle document type restrictions based on role
	$: if ($role) {
		const currentDocType = $formData.documentType;
		const validTypes =
			$role === 'DIST' ? ['PAN', 'VAT'] : ['CITIZENSHIP', 'PASSPORT', 'DRIVING_LICENSE'];

		if (currentDocType && !validTypes.includes(currentDocType)) {
			formData.update((data) => ({
				...data,
				documentType: '',
				documentNumber: ''
			}));
		}

		// Clear business name if role is not DIST
		if ($role !== 'DIST' && $formData.businessName) {
			formData.update((data) => ({ ...data, businessName: '' }));
		}
	}

	// Reset document number when document type changes
	$: if ($documentType !== previousValues.documentType && previousValues.documentType !== '') {
		console.log('Document type changed, resetting document number');
		formData.update((data) => ({ ...data, documentNumber: '' }));
		previousValues.documentType = $documentType;
	}

	onMount(() => {
		fetchTenantsForUserEdit();

		// Initialize previous values if user is already present
		if (user?._id) {
			const initialData = createInitialFormData(user);
			previousValues = {
				tenantId: initialData.tenantId,
				role: initialData.role,
				reportsTo: initialData.reportsTo,
				documentType: initialData.documentType
			};
		}
	});

	// Form validation
	const validateForm = (data) => {
		const errors = [];

		if (!data.email?.trim()) errors.push('Email is required');
		if (!data.username?.trim()) errors.push('Username is required');
		if (!data.role) errors.push('Role is required');
		if (!data.tenantId) errors.push('Tenant is required');

		// Role-specific validation
		if (['ASM', 'SO'].includes(data.role) && !data.reportsTo) {
			errors.push('Supervisor is required for this role');
		}

		return errors;
	};

	async function handleSubmit(event) {
		event.preventDefault();

		const dataToSubmit = { ...$formData };

		// Validate form
		const validationErrors = validateForm(dataToSubmit);
		if (validationErrors.length > 0) {
			addToast({
				type: 'error',
				message: validationErrors.join(', ')
			});
			return;
		}

		// Clean up data
		if (!dataToSubmit.reportsTo) dataToSubmit.reportsTo = null;
		if (!Array.isArray(dataToSubmit.territoryIds)) dataToSubmit.territoryIds = [];

		// Handle profile picture
		const originalProfilePic = user.profilePicture;
		if (dataToSubmit.profilePicture === originalProfilePic || !dataToSubmit.profilePicture) {
			// No change or cleared
		} else if (
			typeof dataToSubmit.profilePicture === 'string' &&
			dataToSubmit.profilePicture.startsWith('data:image')
		) {
			// New upload - let ViewModel handle it
		}

		try {
			const result = await handleUpdateUser(dataToSubmit);
			if (result === true) {
				addToast({
					type: 'success',
					message: 'User updated successfully'
				});
				dispatch('close');
				await listFilteredUsers();
			} else {
				throw new Error(result?.message || 'User update failed');
			}
		} catch (error) {
			console.error('Error updating user:', error);
			addToast({
				type: 'error',
				message: error.message || 'An error occurred while updating the user'
			});
		}
	}

	function handleClose() {
		dispatch('close');
	}

	function handleFileSelect(e) {
		const file = e.target.files?.[0];
		if (!file) return;

		// Validate file type
		if (!file.type.startsWith('image/')) {
			addToast({ type: 'error', message: 'Please select a valid image file' });
			return;
		}

		// Validate file size (5MB limit)
		if (file.size > 5 * 1024 * 1024) {
			addToast({ type: 'error', message: 'Image size must be less than 5MB' });
			return;
		}

		const reader = new FileReader();
		reader.onload = (event) => {
			formData.update((data) => ({
				...data,
				profilePicture: event.target.result
			}));
		};
		reader.onerror = () => {
			addToast({ type: 'error', message: 'Failed to read image file' });
		};
		reader.readAsDataURL(file);

		// Clear input
		e.target.value = '';
	}

	function removeProfilePicture() {
		formData.update((data) => ({ ...data, profilePicture: null }));
	}

	// Helper function to check if supervisor is required
	const isSupervisorRequired = (role) => ['ASM', 'SO'].includes(role);
</script>

<div class="mx-auto max-w-[1200px] rounded-xl bg-white p-8 shadow-sm">
	<!-- Header -->
	<div class="mb-8 text-center">
		<h2
			class="bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-3xl font-bold text-transparent"
		>
			Edit User Account{$formData.username ? ` for ${$formData.username}` : ''}
		</h2>
		<p class="mt-2 text-sm text-gray-600">Update user information</p>
	</div>

	<!-- Loading State -->
	{#if !user?._id || !$formData._id}
		<div class="flex h-64 items-center justify-center">
			<Loader2 class="h-12 w-12 animate-spin text-blue-600" />
			<p class="ml-4 text-gray-600">Loading user data...</p>
		</div>
	{:else}
		<form on:submit={handleSubmit} class="space-y-8">
			<div class="grid grid-cols-1 gap-8 md:grid-cols-2">
				<!-- Left Section: Basic Information -->
				<div class="space-y-6">
					<div class="rounded-lg bg-gray-50 p-6">
						<div class="mb-4 flex items-center">
							<User class="mr-2 h-5 w-5 text-blue-600" />
							<h3 class="text-lg font-semibold text-gray-900">Basic Information</h3>
						</div>

						<div class="space-y-4">
							<!-- Email Field -->
							<div>
								<label for="email" class="mb-1 block text-sm font-medium text-gray-700">
									Email *
								</label>
								<input
									id="email"
									type="email"
									required
									class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
									placeholder="Enter user email"
									bind:value={$formData.email}
								/>
							</div>

							<!-- Username Field -->
							<div>
								<label for="username" class="mb-1 block text-sm font-medium text-gray-700">
									Username *
								</label>
								<input
									id="username"
									type="text"
									required
									class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
									placeholder="Enter unique username"
									bind:value={$formData.username}
								/>
							</div>

							<!-- Phone Number Field -->
							<div>
								<label for="phoneNumber" class="mb-1 block text-sm font-medium text-gray-700">
									Phone Number
								</label>
								<input
									id="phoneNumber"
									type="tel"
									class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
									placeholder="Enter phone number"
									bind:value={$formData.phoneNumber}
								/>
							</div>
						</div>
					</div>

					<!-- Organization Details -->
					<div class="rounded-lg bg-gray-50 p-6">
						<div class="mb-4 flex items-center">
							<Building class="mr-2 h-5 w-5 text-blue-600" />
							<h3 class="text-lg font-semibold text-gray-900">Organization Details</h3>
						</div>

						<div class="space-y-4">
							<!-- Tenant Select (only for ADMIN) -->
							{#if $userStore.role === 'ADMIN'}
								<div>
									<label for="tenant" class="mb-1 block text-sm font-medium text-gray-700">
										Tenant *
									</label>
									<select
										id="tenant"
										required
										class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
										bind:value={$formData.tenantId}
									>
										<option value="" disabled>Select Tenant</option>
										{#each $tenantsForUserEdit as tenant (tenant._id)}
											<option value={tenant._id}>{tenant.name}</option>
										{/each}
									</select>
								</div>
							{/if}

							<!-- Role Select -->
							{#if $formData.tenantId}
								<div>
									<label for="role" class="mb-1 block text-sm font-medium text-gray-700">
										Role *
									</label>
									<select
										id="role"
										required
										class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
										bind:value={$formData.role}
									>
										<option value="" disabled>Select Role</option>
										{#each $roles as role (role.value)}
											<option value={role.value}>{role.label}</option>
										{/each}
									</select>
								</div>
							{/if}

							<!-- Supervisor Select -->
							{#if $formData.role && $formData.tenantId && $formData.role !== 'NSM'}
								<div>
									<label for="supervisor" class="mb-1 block text-sm font-medium text-gray-700">
										Supervisor {isSupervisorRequired($formData.role) ? '*' : '(Optional)'}
									</label>
									<select
										id="supervisor"
										required={isSupervisorRequired($formData.role)}
										class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100"
										bind:value={$formData.reportsTo}
										disabled={$potentialSuperiorsForUserEdit.length === 0}
									>
										<option value="">Select Supervisor</option>
										{#each $potentialSuperiorsForUserEdit as superior (superior._id)}
											<option value={superior._id}>
												{superior.username} ({superior.role})
											</option>
										{/each}
									</select>
									{#if $potentialSuperiorsForUserEdit.length === 0 && $formData.role && $formData.tenantId}
										<p class="mt-1 text-xs text-gray-500">
											No potential supervisors found for this role/tenant.
										</p>
									{/if}
								</div>
							{/if}

							<!-- Territory Select -->
							{#if $formData.role && $formData.tenantId && ($formData.reportsTo || $formData.role === 'NSM')}
								<div>
									<label for="territory" class="mb-2 block text-sm font-semibold text-gray-700">
										Territory {$formData.role !== 'NSM' ? '(Multi-select)' : ''}
									</label>
									<select
										id="territory"
										class="min-h-[80px] w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100"
										multiple
										bind:value={$formData.territoryIds}
										disabled={$territoriesForUserEdit.length === 0}
									>
										{#each $territoriesForUserEdit as territory (territory._id)}
											<option value={territory._id}>{territory.name}</option>
										{/each}
									</select>
									{#if $territoriesForUserEdit.length === 0}
										<p class="mt-1 text-xs text-gray-500">
											No territories available. Select a supervisor or check configuration.
										</p>
									{/if}
								</div>
							{/if}
						</div>
					</div>
				</div>

				<!-- Right Section -->
				<div class="space-y-6">
					<!-- Profile Picture -->
					<div class="rounded-lg bg-gray-50 p-6">
						<div class="mb-4 flex items-center">
							<Upload class="mr-2 h-5 w-5 text-blue-600" />
							<h3 class="text-lg font-semibold text-gray-900">Profile Picture</h3>
						</div>

						<div class="flex flex-col items-center space-y-4">
							<label
								for="profile-picture"
								class="flex h-32 w-32 cursor-pointer items-center justify-center rounded-full border-2 border-dashed border-gray-300 bg-gray-50 transition-colors hover:bg-gray-100"
							>
								{#if $profilePicSrc}
									<div class="h-full w-full overflow-hidden rounded-full">
										<img
											src={$profilePicSrc}
											alt="Profile preview"
											class="h-full w-full object-cover"
										/>
									</div>
								{:else}
									<div class="text-center">
										<User class="mx-auto h-8 w-8 text-gray-400" />
										<p class="mt-2 text-xs text-gray-500">Upload Photo</p>
									</div>
								{/if}
								<input
									id="profile-picture"
									type="file"
									class="hidden"
									accept="image/*"
									on:change={handleFileSelect}
								/>
							</label>

							{#if $formData.profilePicture}
								<button
									type="button"
									class="text-xs text-red-600 transition-colors hover:text-red-800"
									on:click={removeProfilePicture}
								>
									Remove Picture
								</button>
							{/if}
						</div>
					</div>

					<!-- Verification Documents -->
					<div class="rounded-lg bg-gray-50 p-6">
						<div class="mb-4 flex items-center">
							<FileText class="mr-2 h-5 w-5 text-blue-600" />
							<h3 class="text-lg font-semibold text-gray-900">Verification Documents</h3>
						</div>

						<div class="space-y-4">
							<!-- Document Type Select -->
							{#if $formData.role}
								<div>
									<label for="document-type" class="mb-1 block text-sm font-medium text-gray-700">
										Document Type
									</label>
									<select
										id="document-type"
										class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
										bind:value={$formData.documentType}
									>
										<option value="">Select Document Type</option>
										{#if $formData.role === 'DIST'}
											<option value="PAN">PAN Number</option>
											<option value="VAT">VAT Number</option>
										{:else}
											<option value="CITIZENSHIP">Citizenship</option>
											<option value="PASSPORT">Passport</option>
											<option value="DRIVING_LICENSE">Driving License</option>
										{/if}
									</select>
								</div>
							{/if}

							<!-- Document Number Field -->
							{#if $formData.documentType}
								<div>
									<label for="document-number" class="mb-1 block text-sm font-medium text-gray-700">
										Document Number
									</label>
									<input
										id="document-number"
										type="text"
										class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
										placeholder="Enter document number"
										bind:value={$formData.documentNumber}
									/>
								</div>
							{/if}

							<!-- Business Name Field (for DIST role only) -->
							{#if $formData.role === 'DIST'}
								<div>
									<label for="businessName" class="mb-1 block text-sm font-medium text-gray-700">
										Company Name
									</label>
									<input
										id="businessName"
										type="text"
										class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
										placeholder="Enter company name"
										bind:value={$formData.businessName}
									/>
								</div>
							{/if}
						</div>
					</div>
				</div>
			</div>

			<!-- Action Buttons -->
			<div class="flex items-center justify-end gap-3 border-t pt-6">
				<button
					type="button"
					class="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all duration-200 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					on:click={handleClose}
				>
					Cancel
				</button>
				<button
					type="submit"
					class="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
					disabled={$isEditingUser}
				>
					{#if $isEditingUser}
						<Loader2 class="mr-2 h-4 w-4 animate-spin" />
						Saving...
					{:else}
						Save Changes
					{/if}
				</button>
			</div>
		</form>
	{/if}
</div>
