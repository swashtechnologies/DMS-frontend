<script>
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { writable } from 'svelte/store';
	import WholesaleSalesTargetFormFilter from './WholesaleSalesTargetFormFilter.svelte';
	import fetchUsers from '../../UserManagement/services/fetchUsers';
	import { createEventDispatcher } from 'svelte';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import createWholesaleSalesTarget from '../services/createWholesaleSalesTarget';

	export let submitButtonText = 'Create Wholesale Sales Target';
	const dispatch = createEventDispatcher();
	const stlList = writable([]);
	const formFilter = writable({});

	// Form state with proper initialization
	const salesTargetForm = writable({
		tenantId: $userStore.tenantId,
		stlIds: [],
		salesTargetValue: null, // Changed from 0 to null for better validation
		startDate: formatDateForInput(new Date()),
		endDate: formatDateForInput(new Date(new Date().setMonth(new Date().getMonth() + 1)))
	});

	// Validation store
	const formErrors = writable({
		tenantId: '',
		stlIds: '',
		salesTargetValue: '',
		startDate: '',
		endDate: ''
	});

	// UI state
	let isSubmitting = false;
	let formSubmitted = false;

	// Helper to format date for input field
	function formatDateForInput(date) {
		return date.toISOString().split('T')[0];
	}

	// Initialize on component mount
	onMount(() => {
		// If we need to do any initialization on mount
		if ($userStore.role !== 'ADMIN') {
			$salesTargetForm.tenantId = $userStore.tenantId;
		}
	});

	// React to filter changes
	$: if ($formFilter && Object.keys($formFilter).length > 0) {
		handleFetchSTLList();
	}

	const handleFetchSTLList = async () => {
		try {
			const { tenantId } = $formFilter;

			if (!tenantId) {
				stlList.set([]);
				return;
			}

			// Update form tenant ID
			$salesTargetForm.tenantId = tenantId;

			const priorityKeys = ['stlId', 'asmId', 'rsmId', 'nsmId'];
			const selectedKey = priorityKeys.find((key) => $formFilter[key]);

			const requestParams = {
				tenantId,
				role: 'STL'
			};

			if (selectedKey) {
				requestParams.rootUserId = $formFilter[selectedKey];
			}

			// Remove keys with null, undefined, or empty string values
			Object.keys(requestParams).forEach((key) => {
				const value = requestParams[key];
				if (value === null || value === undefined || value === '') {
					delete requestParams[key];
				}
			});

			// Show loading state if needed
			const response = await fetchUsers(requestParams);

			// Clear STL selection when the filter changes
			$salesTargetForm.stlIds = [];
			stlList.set(response || []);
		} catch (error) {
			addToast({ type: 'error', message: error.message || 'Failed to fetch STL list' });
			stlList.set([]);
		}
	};

	// Toggle STL selection
	function toggleSTLSelection(stlId) {
		$salesTargetForm.stlIds = $salesTargetForm.stlIds.includes(stlId)
			? $salesTargetForm.stlIds.filter((id) => id !== stlId)
			: [...$salesTargetForm.stlIds, stlId];

		// Clear the error when selection is made
		if ($salesTargetForm.stlIds.length > 0) {
			$formErrors.stlIds = '';
		}
	}

	// Check if a STL is selected
	function isSTLSelected(stlId) {
		return $salesTargetForm.stlIds.includes(stlId);
	}

	// Select all STLs
	function selectAllSTLs() {
		if ($stlList.length > 0) {
			$salesTargetForm.stlIds = $stlList.map((stl) => stl._id);
			$formErrors.stlIds = '';
		}
	}

	// Clear all STL selections
	function clearSTLSelection() {
		$salesTargetForm.stlIds = [];
	}

	// Form validation
	function validateForm() {
		formSubmitted = true;
		let isValid = true;

		let errors = {
			tenantId: '',
			stlIds: '',
			salesTargetValue: '',
			startDate: '',
			endDate: ''
		};

		if (!$salesTargetForm.tenantId) {
			errors.tenantId = 'Tenant is required';
			isValid = false;
		}

		if (!$salesTargetForm.stlIds || $salesTargetForm.stlIds.length === 0) {
			errors.stlIds = 'At least one STL must be selected';
			isValid = false;
		}

		// Improved validation for sales target value
		if (
			$salesTargetForm.salesTargetValue === null ||
			$salesTargetForm.salesTargetValue === undefined ||
			$salesTargetForm.salesTargetValue === '' ||
			Number($salesTargetForm.salesTargetValue) <= 0
		) {
			errors.salesTargetValue = 'Sales target must be greater than zero';
			isValid = false;
		}

		if (!$salesTargetForm.startDate) {
			errors.startDate = 'Start date is required';
			isValid = false;
		}

		if (!$salesTargetForm.endDate) {
			errors.endDate = 'End date is required';
			isValid = false;
		}

		if (
			$salesTargetForm.startDate &&
			$salesTargetForm.endDate &&
			new Date($salesTargetForm.startDate) >= new Date($salesTargetForm.endDate)
		) {
			errors.endDate = 'End date must be after start date';
			isValid = false;
		}

		$formErrors = errors;
		return isValid;
	}

	// Submit handler
	async function handleSubmit() {
		if (!validateForm()) {
			// Scroll to first error if needed
			return;
		}

		isSubmitting = true;

		try {
			// Format dates back to Date objects for submission
			const formData = {
				...$salesTargetForm,
				startDate: new Date($salesTargetForm.startDate),
				endDate: new Date($salesTargetForm.endDate),
				salesTargetValue: Number($salesTargetForm.salesTargetValue)
			};

			await createWholesaleSalesTarget(formData);
			addToast({ type: 'success', message: 'Sales target created successfully!' });
		} catch (error) {
			console.error('Error submitting form:', error);
			addToast({
				type: 'error',
				message: error.message || 'Failed to create sales target. Please try again.'
			});
		} finally {
			isSubmitting = false;
		}
	}

	// Reset form to initial state
	function resetForm() {
		$salesTargetForm = {
			tenantId: '',
			stlIds: [],
			salesTargetValue: null,
			startDate: formatDateForInput(new Date()),
			endDate: formatDateForInput(new Date(new Date().setMonth(new Date().getMonth() + 1)))
		};

		$formErrors = {
			tenantId: '',
			stlIds: '',
			salesTargetValue: '',
			startDate: '',
			endDate: ''
		};

		formFilter.set({});
		stlList.set([]);
		formSubmitted = false;
	}

	// Cancel handler
	function onCancel() {
		dispatch('close');
	}

	// Watch for date changes to validate
	$: if ($salesTargetForm.startDate && $salesTargetForm.endDate && formSubmitted) {
		if (new Date($salesTargetForm.startDate) >= new Date($salesTargetForm.endDate)) {
			$formErrors.endDate = 'End date must be after start date';
		} else {
			$formErrors.endDate = '';
		}
	}
</script>

<div class="flex justify-center">
	<div
		in:fade={{ duration: 300, delay: 150 }}
		class="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl"
		style="background: linear-gradient(to bottom, #ffffff, #f8faff);"
	>
		<div class="mb-6 rounded-lg bg-gradient-to-r from-blue-600 to-blue-800 p-6 shadow-md">
			<div class="flex items-center space-x-3">
				<div class="rounded-full bg-white/20 p-2">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 text-white"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
						/>
					</svg>
				</div>
				<div>
					<h2 class="text-2xl font-bold text-white">Create New Sales Target</h2>
					<p class="mt-1 text-blue-100">Set sales targets for your wholesale distribution team</p>
				</div>
			</div>
		</div>

		<form on:submit|preventDefault={handleSubmit} class="space-y-6">
			<div class="rounded-lg bg-blue-50 p-4 shadow-sm">
				<WholesaleSalesTargetFormFilter
					on:filterChange={(e) => {
						formFilter.set(e.detail);
					}}
				/>
			</div>

			<!-- Multiple STLs Selection -->
			<div class="space-y-1">
				<label class="flex items-center space-x-1 text-sm font-medium text-gray-700">
					<span>STLs</span>
					<span class="text-red-500">*</span>
				</label>

				<div
					class="w-full overflow-hidden rounded-md border shadow-sm transition-all focus-within:ring-2 focus-within:ring-blue-500"
					class:border-blue-300={!formSubmitted || !$formErrors.stlIds}
					class:border-red-500={formSubmitted && $formErrors.stlIds}
					class:bg-white={true}
				>
					<!-- Action buttons -->
					<div
						class="flex items-center border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white px-3 py-2"
					>
						<span class="text-sm font-medium text-blue-800">Select Territory Leaders</span>
						<div class="ml-auto flex space-x-2">
							<button
								type="button"
								on:click={selectAllSTLs}
								disabled={$stlList.length === 0}
								class="rounded px-2 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800 disabled:cursor-not-allowed disabled:text-gray-400"
							>
								Select All
							</button>
							<span class="text-gray-300">|</span>
							<button
								type="button"
								on:click={clearSTLSelection}
								disabled={$salesTargetForm.stlIds.length === 0}
								class="rounded px-2 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800 disabled:cursor-not-allowed disabled:text-gray-400"
							>
								Clear
							</button>
						</div>
					</div>

					<!-- STL selection list -->
					<div class="max-h-60 overflow-y-auto p-1">
						{#if $stlList.length > 0}
							<div class="grid grid-cols-1 gap-1">
								{#each $stlList as stl}
									<div
										on:click={() => toggleSTLSelection(stl._id)}
										on:keydown={(e) => e.key === 'Enter' && toggleSTLSelection(stl._id)}
										class="flex cursor-pointer items-center rounded-md p-2 transition-colors hover:bg-blue-50"
										class:bg-blue-100={isSTLSelected(stl._id)}
										tabindex="0"
										role="checkbox"
										aria-checked={isSTLSelected(stl._id)}
									>
										<div
											class={`flex h-5 w-5 items-center justify-center rounded border transition-all ${
												isSTLSelected(stl._id)
													? 'border-blue-500 bg-blue-500'
													: 'border-gray-300 bg-white'
											}`}
										>
											{#if isSTLSelected(stl._id)}
												<svg class="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
													<path
														d="M16.707 5.293a1 1 0 00-1.414 0L8 12.586l-2.293-2.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l8-8a1 1 0 000-1.414z"
													/>
												</svg>
											{/if}
										</div>
										<span class="ml-2 text-sm font-medium">{stl.username}</span>
									</div>
								{/each}
							</div>
						{:else}
							<div
								class="flex flex-col items-center justify-center p-6 text-center text-sm text-gray-500"
							>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="mb-2 h-10 w-10 text-blue-200"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
									/>
								</svg>
								<span>Select a tenant using the filter above</span>
							</div>
						{/if}
					</div>

					<!-- Selected count indicator -->
					{#if $salesTargetForm.stlIds.length > 0}
						<div class="border-t border-blue-100 bg-blue-50 p-2 text-sm font-medium text-blue-700">
							{$salesTargetForm.stlIds.length}
							{$salesTargetForm.stlIds.length === 1 ? 'STL' : 'STLs'} selected
						</div>
					{/if}
				</div>

				{#if formSubmitted && $formErrors.stlIds}
					<p class="mt-1 flex items-center text-sm text-red-600">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="mr-1 h-4 w-4"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
						{$formErrors.stlIds}
					</p>
				{/if}
			</div>

			<!-- Target Value -->
			<div class="space-y-1">
				<label
					for="salesTargetValue"
					class="flex items-center space-x-1 text-sm font-medium text-gray-700"
				>
					<span>Sales Target Value</span>
					<span class="text-red-500">*</span>
				</label>
				<div class="relative">
					<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
						<span class="font-medium text-gray-500">$</span>
					</div>
					<input
						type="number"
						id="salesTargetValue"
						min="1"
						bind:value={$salesTargetForm.salesTargetValue}
						placeholder="50000"
						class="w-full rounded-md border py-2 pr-3 pl-8 shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
						class:border-blue-300={!formSubmitted || !$formErrors.salesTargetValue}
						class:border-red-500={formSubmitted && $formErrors.salesTargetValue}
					/>
				</div>
				{#if formSubmitted && $formErrors.salesTargetValue}
					<p class="mt-1 flex items-center text-sm text-red-600">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="mr-1 h-4 w-4"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
						{$formErrors.salesTargetValue}
					</p>
				{/if}
			</div>

			<!-- Date Range -->
			<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
				<!-- Start Date -->
				<div class="space-y-1">
					<label
						for="startDate"
						class="flex items-center space-x-1 text-sm font-medium text-gray-700"
					>
						<span>Start Date</span>
						<span class="text-red-500">*</span>
					</label>
					<div class="relative">
						<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 text-gray-400"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
								/>
							</svg>
						</div>
						<input
							type="date"
							id="startDate"
							bind:value={$salesTargetForm.startDate}
							class="w-full rounded-md border py-2 pr-3 pl-10 shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
							class:border-blue-300={!formSubmitted || !$formErrors.startDate}
							class:border-red-500={formSubmitted && $formErrors.startDate}
						/>
					</div>
					{#if formSubmitted && $formErrors.startDate}
						<p class="mt-1 flex items-center text-sm text-red-600">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="mr-1 h-4 w-4"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
							{$formErrors.startDate}
						</p>
					{/if}
				</div>

				<!-- End Date -->
				<div class="space-y-1">
					<label
						for="endDate"
						class="flex items-center space-x-1 text-sm font-medium text-gray-700"
					>
						<span>End Date</span>
						<span class="text-red-500">*</span>
					</label>
					<div class="relative">
						<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 text-gray-400"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
								/>
							</svg>
						</div>
						<input
							type="date"
							id="endDate"
							bind:value={$salesTargetForm.endDate}
							class="w-full rounded-md border py-2 pr-3 pl-10 shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
							class:border-blue-300={!formSubmitted || !$formErrors.endDate}
							class:border-red-500={formSubmitted && $formErrors.endDate}
						/>
					</div>
					{#if formSubmitted && $formErrors.endDate}
						<p class="mt-1 flex items-center text-sm text-red-600">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="mr-1 h-4 w-4"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
							{$formErrors.endDate}
						</p>
					{/if}
				</div>
			</div>

			<!-- Form Actions -->
			<div class="flex justify-end space-x-3 border-t border-gray-200 pt-5">
				<button
					type="button"
					on:click={onCancel}
					class="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
				>
					Cancel
				</button>
				<button
					type="submit"
					disabled={isSubmitting}
					class="inline-flex items-center justify-center rounded-md border border-transparent bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
				>
					{#if isSubmitting}
						<svg
							class="mr-2 -ml-1 h-4 w-4 animate-spin text-white"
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
						{submitButtonText}
					{/if}
				</button>
			</div>
		</form>
	</div>
</div>
