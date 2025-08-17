<script>
	import { createEventDispatcher, onMount } from 'svelte';
	import { writable } from 'svelte/store';
	import {
		territoryLevels,
		parentTerritories,
		territories,
		modalStatus,
		tenantListForTerritory,
		fetchTenantsForTerritory
	} from '../viewmodels/TerritoryManagerViewModel';
	import {
		handleCreateTerritory,
		fetchParentTerritories,
		updateModalStatus,
		handleUpdateTerritory
	} from '../viewmodels/TerritoryManagerViewModel';
	import { Map, ChevronDown, Save, X, Building, MapPin, Layers } from 'lucide-svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';

	// Props to accept territory data for update mode
	export let editMode = false;
	export let territoryToEdit = null;

	// Create the event dispatcher
	const dispatch = createEventDispatcher();

	const formData = writable({
		name: '',
		level: 'COUNTRY',
		parentTerritoryId: null,
		tenantId: $userStore.tenantId
	});

	// Derive disabled state directly from formData
	$: create_disabled = !$formData.tenantId;

	let formTitle = editMode ? 'Update Territory' : 'Create New Territory';
	let buttonText = editMode ? 'Update Territory' : 'Create Territory';
	let formErrors = {};
	let isSubmitting = false;

	onMount(async () => {
		// Fetch tenants
		if ($userStore.role === 'ADMIN') {
			await fetchTenantsForTerritory();
		}

		// If in edit mode, populate form with existing territory data
		if (editMode && territoryToEdit) {
			formData.update((data) => ({
				...data,
				name: territoryToEdit.name,
				level: territoryToEdit.level,
				parentTerritoryId: territoryToEdit.parentTerritoryId,
				tenantId: territoryToEdit.tenantId || ''
			}));

			if (territoryToEdit.level !== 'COUNTRY') {
				await fetchParentTerritories(territoryToEdit.level);
			}
		}
	});

	function validateForm() {
		formErrors = {};

		if (!$formData.name.trim()) {
			formErrors.name = 'Territory name is required';
		}

		if (!$formData.tenantId) {
			formErrors.tenantId = 'Please select a tenant';
		}

		return Object.keys(formErrors).length === 0;
	}

	async function handleSubmit() {
		if (!validateForm()) return;

		isSubmitting = true;

		const territory = {
			name: $formData.name,
			level: $formData.level,
			parentTerritoryId: $formData.parentTerritoryId || null,
			tenantId: $formData.tenantId
		};

		// If in edit mode, include the ID for update
		if (editMode && territoryToEdit) {
			territory._id = territoryToEdit._id;
		}

		try {
			// Dispatch different events based on mode
			if (!editMode) {
				await handleCreateTerritory(territory);
			} else {
				await handleUpdateTerritory({
					_id: territoryToEdit._id,
					name: territory.name,
					level: territory.level
				});
			}

			// Reset form fields if not in edit mode
			if (!editMode) {
				formData.set({
					name: '',
					level: 'COUNTRY',
					parentTerritoryId: null,
					tenantId: $formData.tenantId // Keep the tenant selected
				});
			}
		} catch (error) {
			console.error('Error saving territory:', error);
		} finally {
			isSubmitting = false;
		}
	}

	function handleCancel() {
		updateModalStatus('create', false);
		updateModalStatus('update', false);
		updateModalStatus('delete', false);
	}

	function handleLevelChange(event) {
		$formData.parentTerritoryId = null;
		fetchParentTerritories($formData.tenantId, event.target.value);
	}
</script>

<div class="mx-auto max-w-lg rounded-lg bg-white p-6 shadow-lg">
	<div class="mb-6 flex items-center space-x-3">
		<MapPin class="h-6 w-6 text-blue-600" />
		<h2 class="text-2xl font-bold text-gray-800">{formTitle}</h2>
	</div>

	<form on:submit|preventDefault={handleSubmit} class="space-y-5">
		<!-- Tenant Selection -->
		{#if $userStore.role === 'ADMIN'}
			<div class="group">
				<label for="tenantId" class="mb-2 block text-sm font-semibold text-gray-700">
					Tenant <span class="text-red-500">*</span>
				</label>
				<div class="relative">
					<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
						<Building class="h-5 w-5 text-gray-400" />
					</div>
					<select
						id="tenantId"
						bind:value={$formData.tenantId}
						class="block w-full rounded-lg border border-gray-300 bg-white py-2.5 pr-10 pl-10 text-gray-700 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-500"
						class:border-red-500={formErrors.tenantId}
						required
					>
						<option value="">Select a tenant</option>
						{#each $tenantListForTerritory as tenant}
							<option value={tenant._id}>{tenant.name}</option>
						{/each}
					</select>
					<div
						class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700"
					>
						<ChevronDown class="h-4 w-4" />
					</div>
				</div>
				{#if formErrors.tenantId}
					<p class="mt-1 text-sm text-red-500">{formErrors.tenantId}</p>
				{/if}
			</div>
		{/if}

		<!-- Territory Name -->
		<div class="group">
			<label for="name" class="mb-2 block text-sm font-semibold text-gray-700">
				Territory Name <span class="text-red-500">*</span>
			</label>
			<div class="relative">
				<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
					<MapPin class="h-5 w-5 text-gray-400" />
				</div>
				<input
					type="text"
					id="name"
					bind:value={$formData.name}
					required
					class="block w-full rounded-lg border border-gray-300 py-2.5 pr-3 pl-10 text-gray-700 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100"
					class:border-red-500={formErrors.name}
					placeholder="Enter territory name"
				/>
			</div>
			{#if formErrors.name}
				<p class="mt-1 text-sm text-red-500">{formErrors.name}</p>
			{/if}
		</div>

		<!-- Territory Level -->
		<div class="group">
			<label for="level" class="mb-2 block text-sm font-semibold text-gray-700">
				Territory Level
			</label>
			<div class="relative">
				<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
					<Layers class="h-5 w-5 text-gray-400" />
				</div>
				<select
					id="level"
					bind:value={$formData.level}
					on:change={handleLevelChange}
					class="block w-full rounded-lg border border-gray-300 bg-white py-2.5 pr-10 pl-10 text-gray-700 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				>
					{#each $territoryLevels as levelOption}
						<option value={levelOption.value}>{levelOption.label}</option>
					{/each}
				</select>
				<div
					class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700"
				>
					<ChevronDown class="h-4 w-4" />
				</div>
			</div>
			<div class="mt-2 flex flex-wrap gap-2">
				{#each $territoryLevels as level}
					<span
						class="rounded-full border px-3 py-1 text-xs font-medium
						{level.value === $formData.level ? 'ring-2 ring-offset-1' : ''}
						{level.value === 'COUNTRY'
							? 'border-blue-200 bg-blue-100 text-blue-800'
							: level.value === 'PROVINCE'
								? 'border-green-200 bg-green-100 text-green-800'
								: level.value === 'TOWN'
									? 'border-yellow-200 bg-yellow-100 text-yellow-800'
									: level.value === 'TOWN_AREA'
										? 'border-purple-200 bg-purple-100 text-purple-800'
										: 'border-red-200 bg-red-100 text-red-800'}"
					>
						{level.label}
					</span>
				{/each}
			</div>
		</div>

		<!-- Parent Territory -->
		<div class="group">
			<label for="parentTerritoryId" class="mb-2 block text-sm font-semibold text-gray-700">
				Parent Territory
			</label>
			<div class="relative">
				<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
					<Map class="h-5 w-5 text-gray-400" />
				</div>
				<select
					id="parentTerritoryId"
					disabled={$formData.level === 'COUNTRY'}
					bind:value={$formData.parentTerritoryId}
					class="block w-full rounded-lg border border-gray-300 bg-white py-2.5 pr-10 pl-10 text-gray-700 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-500"
				>
					<option value={null}>No Parent (Top Level)</option>
					{#each $parentTerritories as territory}
						<option value={territory._id}>{territory.name}</option>
					{/each}
				</select>
				<div
					class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700"
				>
					<ChevronDown class="h-4 w-4" />
				</div>
			</div>
			{#if $formData.level === 'COUNTRY'}
				<p class="mt-1 text-xs text-gray-500">Country-level territories cannot have parents</p>
			{:else if $parentTerritories.length === 0}
				<p class="mt-1 text-xs text-amber-600">No eligible parent territories available</p>
			{/if}
		</div>

		<!-- Form actions -->
		<div class="mt-8 flex items-center justify-between">
			<button
				type="submit"
				disabled={isSubmitting || create_disabled}
				class="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-2.5 font-medium text-white shadow-md transition-all duration-300 hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
			>
				{#if isSubmitting}
					<svg
						class="mr-2 h-4 w-4 animate-spin text-white"
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
					>
						<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"
						></circle>
						<path
							class="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
						></path>
					</svg>
					Processing...
				{:else}
					<Save class="mr-2 h-5 w-5" />
					{buttonText}
				{/if}
			</button>
			<button
				type="button"
				on:click={handleCancel}
				class="inline-flex items-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900 focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 focus:outline-none"
			>
				<X class="mr-2 h-5 w-5" />
				Cancel
			</button>
		</div>
	</form>
</div>
