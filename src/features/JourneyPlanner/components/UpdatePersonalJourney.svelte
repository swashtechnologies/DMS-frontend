<!-- UpdatePersonalJourney.svelte -->
<script>
	import { createEventDispatcher, onMount } from 'svelte';
	import {
		Calendar,
		Clock,
		MapPin,
		User,
		FileText,
		AlertCircle,
		Moon,
		Navigation,
		Map,
		Building,
		Check,
		X,
		Save,
		ArrowLeft,
		ChevronRight
	} from 'lucide-svelte';
	import NepaliDatePicker from '$lib/components/BikramSambat/NepaliDatePicker.svelte';

	export let journeyId; // ID of the journey to update
	export let existingData = null; // Pre-filled data if available

	const dispatch = createEventDispatcher();

	// Form data
	let formData = {
		weekday: '',
		date: '',
		bsDate: '',
		from: '',
		to: '',
		distributorName: '',
		night: '',
		remarks: ''
	};

	// Form errors
	let errors = {};
	let isLoading = false;
	let isLoadingData = true;

	// Form progress
	let progress = 0;
	$: {
		// Calculate form completion percentage
		const requiredFields = ['weekday', 'date', 'bsDate', 'from', 'to', 'distributorName'];
		const filledFields = requiredFields.filter((field) => formData[field]).length;
		progress = Math.round((filledFields / requiredFields.length) * 100);
	}

	// Days of the week
	const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

	onMount(async () => {
		if (existingData) {
			formData = { ...existingData };
			isLoadingData = false;
		}
	});

	// Validate the form
	function validateForm() {
		errors = {};
		let isValid = true;

		// Weekday validation
		if (!formData.weekday) {
			errors.weekday = 'Weekday is required';
			isValid = false;
		}

		// Date validation
		if (!formData.date) {
			errors.date = 'Date is required';
			isValid = false;
		}

		// bsDate validation
		if (!formData.bsDate) {
			errors.bsDate = 'Nepali date is required';
			isValid = false;
		}

		// From validation
		if (!formData.from) {
			errors.from = 'From location is required';
			isValid = false;
		}

		// To validation
		if (!formData.to) {
			errors.to = 'To location is required';
			isValid = false;
		}

		// Distributor name validation
		if (!formData.distributorName) {
			errors.distributorName = 'Distributor name is required';
			isValid = false;
		}

		return isValid;
	}

	// Handle form submission
	function handleSubmit() {
		if (validateForm()) {
			isLoading = true;
			dispatch('submit', formData);
		}
	}

	function handleModalClose() {
		dispatch('close');
	}

	// Go back function
	function goBack() {
		dispatch('close');
	}

	// Auto-select weekday based on date selection
	$: if (formData.date) {
		const selectedDate = new Date(formData.date);
		formData.weekday = weekdays[selectedDate.getDay()];
	}

	// Field change handlers for animations
	function handleFieldFocus(event) {
		event.target.parentElement.classList.add('focused');
	}

	function handleFieldBlur(event) {
		event.target.parentElement.classList.remove('focused');
	}
</script>

<div class="mx-auto max-w-2xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
	<!-- Header with gradient background -->
	<div class="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5 text-white">
		<div class="flex items-center justify-between">
			<h2 class="flex items-center text-2xl font-bold">
				<div class="mr-3 rounded-lg bg-white/20 p-2">
					<Calendar size={24} />
				</div>
				Update Personal Journey
			</h2>
			<button
				on:click={goBack}
				class="flex items-center rounded-md bg-white/20 px-3 py-2 text-sm font-medium text-white transition-colors duration-300 hover:bg-white/30"
			>
				<ArrowLeft class="mr-1" size={16} />
				Back
			</button>
		</div>
		<div class="mt-4">
			<div class="mb-1 flex justify-between text-xs font-medium">
				<span>Form Completion</span>
				<span>{progress}%</span>
			</div>
			<div class="h-2 w-full rounded-full bg-white/20">
				<div class="progress-bar h-2 rounded-full bg-white" style="width: {progress}%"></div>
			</div>
		</div>
	</div>

	{#if isLoadingData}
		<div class="flex h-64 items-center justify-center">
			<div class="h-12 w-12 animate-spin rounded-full border-b-2 border-indigo-600"></div>
		</div>
	{:else}
		<form on:submit|preventDefault={handleSubmit} class="space-y-6 p-6">
			<!-- Date and Weekday Row -->
			<div class="grid grid-cols-1 gap-5 md:grid-cols-2">
				<div class="form-group relative" style="z-index: 50;">
					<label for="date" class="mb-2 block flex items-center text-sm font-medium text-gray-700">
						<div class="mr-2 rounded-md bg-indigo-100 p-1.5">
							<Calendar class="text-indigo-600" size={16} />
						</div>
						Date
					</label>
					<div
						class="input-container rounded-lg border border-gray-300 shadow-sm transition-all hover:border-indigo-400"
					>
						<NepaliDatePicker
							on:dateSelect={(event) => {
								console.log(event.detail, formData);
								formData.bsDate = event.detail.formatted;
							}}
							theme="indigo"
							placeholder="मिति छान्नुहोस्"
							bind:value={formData.date}
						/>
					</div>
					{#if errors.date}
						<p class="error-shake mt-2 flex items-center text-xs text-red-500">
							<AlertCircle class="mr-1" size={12} />
							{errors.date}
						</p>
					{/if}
				</div>

				<div class="form-group">
					<label
						for="weekday"
						class="mb-2 block flex items-center text-sm font-medium text-gray-700"
					>
						<div class="mr-2 rounded-md bg-indigo-100 p-1.5">
							<Calendar class="text-indigo-600" size={16} />
						</div>
						Weekday
					</label>
					<div class="input-container relative">
						<select
							id="weekday"
							bind:value={formData.weekday}
							on:focus={handleFieldFocus}
							on:blur={handleFieldBlur}
							class="form-control w-full appearance-none rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
						>
							<option value="" disabled>Select Weekday</option>
							{#each weekdays as day}
								<option value={day}>{day}</option>
							{/each}
						</select>
						<div
							class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500"
						>
							<ChevronRight size={16} class="rotate-90 transform" />
						</div>
					</div>
					{#if errors.weekday}
						<p class="error-shake mt-2 flex items-center text-xs text-red-500">
							<AlertCircle class="mr-1" size={12} />
							{errors.weekday}
						</p>
					{/if}
				</div>
			</div>

			<!-- Travel Card -->
			<div
				class="rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 p-5 shadow-sm"
				style="z-index: 10; position: relative;"
			>
				<h3 class="mb-4 flex items-center text-lg font-semibold text-indigo-800">
					<Map class="mr-2 text-indigo-600" size={20} />
					Travel Information
				</h3>

				<!-- From and To Locations -->
				<div class="grid grid-cols-1 gap-5 md:grid-cols-2">
					<div class="form-group">
						<label
							for="from"
							class="mb-2 block flex items-center text-sm font-medium text-gray-700"
						>
							<div class="mr-2 rounded-md bg-blue-100 p-1.5">
								<Navigation class="text-blue-600" size={16} />
							</div>
							From
						</label>
						<div class="input-container">
							<input
								type="text"
								id="from"
								bind:value={formData.from}
								on:focus={handleFieldFocus}
								on:blur={handleFieldBlur}
								placeholder="Starting location"
								class="form-control w-full rounded-lg border border-gray-300 px-4 py-3 shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
							/>
						</div>
						{#if errors.from}
							<p class="error-shake mt-2 flex items-center text-xs text-red-500">
								<AlertCircle class="mr-1" size={12} />
								{errors.from}
							</p>
						{/if}
					</div>

					<div class="form-group">
						<label for="to" class="mb-2 block flex items-center text-sm font-medium text-gray-700">
							<div class="mr-2 rounded-md bg-green-100 p-1.5">
								<MapPin class="text-green-600" size={16} />
							</div>
							To
						</label>
						<div class="input-container">
							<input
								type="text"
								id="to"
								bind:value={formData.to}
								on:focus={handleFieldFocus}
								on:blur={handleFieldBlur}
								placeholder="Destination"
								class="form-control w-full rounded-lg border border-gray-300 px-4 py-3 shadow-sm transition-all focus:border-green-500 focus:ring-2 focus:ring-green-200 focus:outline-none"
							/>
						</div>
						{#if errors.to}
							<p class="error-shake mt-2 flex items-center text-xs text-red-500">
								<AlertCircle class="mr-1" size={12} />
								{errors.to}
							</p>
						{/if}
					</div>
				</div>
			</div>

			<!-- Additional Info Card -->
			<div
				class="rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 p-5 shadow-sm"
				style="z-index: 10; position: relative;"
			>
				<h3 class="mb-4 flex items-center text-lg font-semibold text-purple-800">
					<Building class="mr-2 text-purple-600" size={20} />
					Additional Information
				</h3>

				<!-- Distributor Name -->
				<div class="form-group mb-5">
					<label
						for="distributorName"
						class="mb-2 block flex items-center text-sm font-medium text-gray-700"
					>
						<div class="mr-2 rounded-md bg-purple-100 p-1.5">
							<User class="text-purple-600" size={16} />
						</div>
						Distributor Name
					</label>
					<div class="input-container">
						<input
							type="text"
							id="distributorName"
							bind:value={formData.distributorName}
							on:focus={handleFieldFocus}
							on:blur={handleFieldBlur}
							placeholder="Enter distributor name"
							class="form-control w-full rounded-lg border border-gray-300 px-4 py-3 shadow-sm transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-200 focus:outline-none"
						/>
					</div>
					{#if errors.distributorName}
						<p class="error-shake mt-2 flex items-center text-xs text-red-500">
							<AlertCircle class="mr-1" size={12} />
							{errors.distributorName}
						</p>
					{/if}
				</div>

				<!-- Night Stay -->
				<div class="form-group">
					<label for="night" class="mb-2 block flex items-center text-sm font-medium text-gray-700">
						<div class="mr-2 rounded-md bg-indigo-100 p-1.5">
							<Moon class="text-indigo-600" size={16} />
						</div>
						Night Stay (Optional)
					</label>
					<div class="input-container">
						<input
							type="text"
							id="night"
							bind:value={formData.night}
							on:focus={handleFieldFocus}
							on:blur={handleFieldBlur}
							placeholder="Night stay location (if applicable)"
							class="form-control w-full rounded-lg border border-gray-300 px-4 py-3 shadow-sm transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
						/>
					</div>
				</div>
			</div>

			<!-- Remarks -->
			<div class="form-group">
				<label for="remarks" class="mb-2 block flex items-center text-sm font-medium text-gray-700">
					<div class="mr-2 rounded-md bg-amber-100 p-1.5">
						<FileText class="text-amber-600" size={16} />
					</div>
					Remarks (Optional)
				</label>
				<div class="input-container">
					<textarea
						id="remarks"
						bind:value={formData.remarks}
						on:focus={handleFieldFocus}
						on:blur={handleFieldBlur}
						placeholder="Additional notes or comments"
						class="form-control min-h-24 w-full rounded-lg border border-gray-300 px-4 py-3 shadow-sm transition-all focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
					></textarea>
				</div>
			</div>

			<!-- Action Buttons -->
			<div class="grid grid-cols-1 gap-4 pt-4 md:grid-cols-2">
				<!-- Cancel Button -->
				<button
					type="button"
					on:click={() => handleModalClose()}
					class="flex items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 focus:ring-2 focus:ring-red-200 focus:outline-none"
				>
					<X class="mr-2 text-red-600" size={18} />
					Cancel
				</button>

				<!-- Submit Button -->
				<button
					type="submit"
					disabled={isLoading}
					class="flex items-center justify-center rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 font-medium text-white shadow-md transition-all duration-300 hover:from-indigo-700 hover:to-purple-700 focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:outline-none"
				>
					{#if isLoading}
						<div class="mr-2 h-5 w-5 animate-spin rounded-full border-b-2 border-white"></div>
						Updating...
					{:else}
						<Save class="mr-2" size={18} />
						Update Journey
					{/if}
				</button>
			</div>
		</form>
	{/if}
</div>

<style>
	.form-group {
		position: relative;
		transition: all 0.3s ease;
	}

	.form-control {
		transition: all 0.3s ease;
	}

	.focused .input-icon {
		color: #4f46e5;
		transform: translateY(-2px);
	}

	.error-shake {
		animation: shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
	}

	@keyframes shake {
		10%,
		90% {
			transform: translateX(-1px);
		}
		20%,
		80% {
			transform: translateX(2px);
		}
		30%,
		50%,
		70% {
			transform: translateX(-4px);
		}
		40%,
		60% {
			transform: translateX(4px);
		}
	}

	.progress-bar {
		transition: width 0.5s ease;
	}

	.input-container {
		position: relative;
		transition: all 0.3s ease;
	}

	.input-container:focus-within {
		transform: translateY(-2px);
	}

	/* Add styles for the NepaliDatePicker component to ensure it's visible */
	:global(.nepali-date-picker-container) {
		z-index: 100;
		position: relative;
	}

	:global(.nepali-date-picker-dropdown) {
		z-index: 100;
		position: absolute;
	}
</style>
