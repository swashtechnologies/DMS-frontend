<script>
	import {
		DollarSign,
		CreditCard,
		Building,
		MapPin,
		FileText,
		Camera,
		User,
		Hash,
		Edit,
		Save,
		X,
		AlertCircle,
		Banknote
	} from 'lucide-svelte';
	import { createEventDispatcher } from 'svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';

	const dispatch = createEventDispatcher();

	export let existingData = {
		_id: '',
		distributorName: '',
		address: '',
		accountOf: 'GSI',
		paymentMode: 'CASH',
		bankName: '',
		chequeNumber: '',
		amount: '',
		remarks: '',
		paymentPhotoUrl: null
	};

	export let paymentId = existingData._id || '';
	export let showConfirmation = false;
	export let updateSuccessful = false;
	export let updateMessage = '';

	let isSubmitting = false;

	// Form data initialized with existing values
	let formData = { ...existingData };
	let originalData = { ...existingData };
	let newPhoto = null;
	let photoRemoved = false;
	let isDirty = false;

	// Available options for dropdowns
	const accountOptions = ['GSI', 'Sales', 'Distribution', 'Marketing', 'Other'];
	const bankOptions = [
		'State Bank of India',
		'HDFC Bank',
		'ICICI Bank',
		'Axis Bank',
		'Punjab National Bank',
		'Bank of Baroda',
		'Kotak Mahindra Bank',
		'Yes Bank',
		'Other'
	];

	// Track changes to determine if form is dirty
	$: {
		isDirty =
			JSON.stringify({
				...formData,
				paymentPhotoUrl: null // Exclude paymentPhotoUrl from comparison
			}) !==
				JSON.stringify({
					...originalData,
					paymentPhotoUrl: null // Exclude paymentPhotoUrl from comparison
				}) ||
			newPhoto !== null ||
			photoRemoved;
	}

	// Handle form submission
	const handleSubmit = () => {
		isSubmitting = true;

		const data = new FormData();

		// List of always-required fields to include if not empty
		const baseFields = [
			'distributorName',
			'address',
			'accountOf',
			'paymentMode',
			'amount',
			'remarks'
		];

		for (const field of baseFields) {
			const value = formData[field];
			if (
				value !== null &&
				value !== undefined &&
				(typeof value !== 'string' || value.trim() !== '')
			) {
				data.append(field, value);
			}
		}

		// Conditionally append bankName and chequeNumber for CHEQUE payments
		if (formData.paymentMode === 'CHEQUE') {
			if (formData.bankName?.trim()) {
				data.append('bankName', formData.bankName.trim());
			}
			if (formData.chequeNumber?.trim()) {
				data.append('chequeNumber', formData.chequeNumber.trim());
			}
		}

		// Append photo only if a new one was selected
		if (newPhoto instanceof File) {
			data.append('photo', newPhoto);
		} else if (photoRemoved) {
			// If photo was explicitly removed, send a flag to indicate removal
			data.append('removePhoto', 'true');
		}
		// If neither condition is met, we don't send anything related to the photo,
		// which means the server should keep the existing photo

		// Dispatch the update event
		dispatch('update', {
			_id: formData._id,
			data
		});

		isSubmitting = false;
	};

	// Handle file selection for photo
	const handleFileChange = (event) => {
		const file = event.target.files[0];
		if (file) {
			// If there was a previous blob URL, revoke it
			if (formData.paymentPhotoUrl && formData.paymentPhotoUrl.startsWith('blob:')) {
				URL.revokeObjectURL(formData.paymentPhotoUrl);
			}

			newPhoto = file;
			photoRemoved = false;
			// Create a temporary URL for preview
			formData.paymentPhotoUrl = URL.createObjectURL(file);
		}
	};

	// Reset form to original values
	const resetForm = () => {
		// If there's a blob URL, revoke it
		if (formData.paymentPhotoUrl && formData.paymentPhotoUrl.startsWith('blob:')) {
			URL.revokeObjectURL(formData.paymentPhotoUrl);
		}

		formData = { ...originalData };
		newPhoto = null;
		photoRemoved = false;

		// Reset file input
		const fileInput = document.getElementById('photo');
		if (fileInput) {
			fileInput.value = '';
		}
	};

	// Remove photo
	const removePhoto = () => {
		if (formData.paymentPhotoUrl && formData.paymentPhotoUrl.startsWith('blob:')) {
			URL.revokeObjectURL(formData.paymentPhotoUrl);
		}
		formData.paymentPhotoUrl = null;
		newPhoto = null;
		photoRemoved = true;

		// Reset file input
		const fileInput = document.getElementById('photo');
		if (fileInput) {
			fileInput.value = '';
		}
	};

	// Cancel update and go back
	const cancelUpdate = () => {
		// Clean up any blob URLs before navigating away
		if (formData.paymentPhotoUrl && formData.paymentPhotoUrl.startsWith('blob:')) {
			URL.revokeObjectURL(formData.paymentPhotoUrl);
		}
		newPhoto = null;

		dispatch('cancel');
	};

	// Show bank details only when payment mode is CHEQUE
	$: showBankDetails = formData.paymentMode === 'CHEQUE';
</script>

<div class="min-h-screen bg-blue-50 px-4 py-8 sm:px-6 lg:px-8">
	<div class="mx-auto max-w-md overflow-hidden rounded-xl bg-white shadow-lg md:max-w-2xl">
		<div class="bg-gradient-to-r from-blue-500 to-indigo-600 p-6">
			<div class="flex items-center justify-center">
				<Edit class="mr-2 h-8 w-8 text-white" />
				<h2 class="text-2xl font-bold text-white">Update Payment</h2>
			</div>
			{#if paymentId}
				<p class="mt-2 text-center text-blue-100">ID: {paymentId}</p>
			{/if}
		</div>

		{#if showConfirmation}
			<div
				class={`mx-6 mt-4 border-l-4 ${updateSuccessful ? 'border-blue-400 bg-blue-50' : 'border-red-400 bg-red-50'} p-4`}
			>
				<div class="flex">
					<div class="flex-shrink-0">
						<AlertCircle class="h-5 w-5 text-{updateSuccessful ? 'blue' : 'red'}-400" />
					</div>
					<div class="ml-3">
						<p class="text-sm text-{updateSuccessful ? 'blue' : 'red'}-700">{updateMessage}</p>
					</div>
					<div class="ml-auto pl-3">
						<div class="-mx-1.5 -my-1.5">
							<button
								type="button"
								on:click={() => (showConfirmation = false)}
								class="inline-flex rounded-md p-1.5 text-{updateSuccessful
									? 'blue'
									: 'red'}-500 hover:bg-{updateSuccessful ? 'blue' : 'red'}-100 focus:outline-none"
							>
								<X class="h-4 w-4" />
							</button>
						</div>
					</div>
				</div>
			</div>
		{/if}

		<form class="space-y-6 p-6" on:submit|preventDefault={handleSubmit}>
			<!-- Distributor Name -->
			<div class="space-y-2">
				<label for="distributorName" class="flex items-center text-sm font-medium text-gray-700">
					<User class="mr-2 h-4 w-4 text-blue-500" />
					Distributor Name
				</label>
				<input
					type="text"
					id="distributorName"
					bind:value={formData.distributorName}
					required
					placeholder="Enter distributor name"
					class="w-full rounded-md border border-blue-200 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>

			<!-- Address -->
			<div class="space-y-2">
				<label for="address" class="flex items-center text-sm font-medium text-gray-700">
					<MapPin class="mr-2 h-4 w-4 text-blue-500" />
					Address
				</label>
				<textarea
					id="address"
					bind:value={formData.address}
					rows="2"
					required
					placeholder="Enter distributor's full address"
					class="w-full rounded-md border border-blue-200 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				></textarea>
			</div>

			<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
				<!-- Account Of (now a dropdown) -->
				<div class="space-y-2">
					<label for="accountOf" class="flex items-center text-sm font-medium text-gray-700">
						<Building class="mr-2 h-4 w-4 text-blue-500" />
						Account Of
					</label>
					<select
						id="accountOf"
						bind:value={formData.accountOf}
						required
						class="w-full rounded-md border border-blue-200 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					>
						{#each accountOptions as option}
							<option value={option}>{option}</option>
						{/each}
					</select>
				</div>

				<!-- Payment Mode -->
				<div class="space-y-2">
					<label for="paymentMode" class="flex items-center text-sm font-medium text-gray-700">
						<DollarSign class="mr-2 h-4 w-4 text-blue-500" />
						Payment Mode
					</label>
					<select
						id="paymentMode"
						bind:value={formData.paymentMode}
						class="w-full rounded-md border border-blue-200 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					>
						<option value="CASH">CASH</option>
						<option value="CHEQUE">CHEQUE</option>
					</select>
				</div>
			</div>

			<!-- Conditional fields for CHEQUE payment mode -->
			{#if showBankDetails}
				<div class="grid grid-cols-1 gap-6 rounded-lg bg-blue-50 p-4 md:grid-cols-2">
					<!-- Bank Name (now a dropdown) -->
					<div class="space-y-2">
						<label for="bankName" class="flex items-center text-sm font-medium text-gray-700">
							<Banknote class="mr-2 h-4 w-4 text-blue-500" />
							Bank Name
						</label>
						<select
							id="bankName"
							bind:value={formData.bankName}
							required={showBankDetails}
							class="w-full rounded-md border border-blue-200 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
						>
							<option value="" disabled>Select a bank</option>
							{#each bankOptions as bank}
								<option value={bank}>{bank}</option>
							{/each}
						</select>
					</div>

					<!-- Cheque Number -->
					<div class="space-y-2">
						<label for="chequeNumber" class="flex items-center text-sm font-medium text-gray-700">
							<Hash class="mr-2 h-4 w-4 text-blue-500" />
							Cheque Number
						</label>
						<input
							type="text"
							id="chequeNumber"
							bind:value={formData.chequeNumber}
							required={showBankDetails}
							placeholder="Enter cheque number"
							class="w-full rounded-md border border-blue-200 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
						/>
					</div>
				</div>
			{/if}

			<!-- Amount -->
			<div class="space-y-2">
				<label for="amount" class="flex items-center text-sm font-medium text-gray-700">
					<DollarSign class="mr-2 h-4 w-4 text-blue-500" />
					Amount
				</label>
				<div class="relative">
					<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
						<span class="text-gray-500 sm:text-sm">₹</span>
					</div>
					<input
						type="number"
						id="amount"
						bind:value={formData.amount}
						required
						min="0"
						placeholder="0.00"
						class="w-full rounded-md border border-blue-200 py-2 pr-3 pl-7 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
				</div>
			</div>

			<!-- Remarks -->
			<div class="space-y-2">
				<label for="remarks" class="flex items-center text-sm font-medium text-gray-700">
					<FileText class="mr-2 h-4 w-4 text-blue-500" />
					Remarks
				</label>
				<textarea
					id="remarks"
					bind:value={formData.remarks}
					rows="2"
					placeholder="Add any additional information or notes"
					class="w-full rounded-md border border-blue-200 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				></textarea>
			</div>

			<!-- Photo Upload -->
			<div class="space-y-2">
				<label for="photo" class="flex items-center text-sm font-medium text-gray-700">
					<Camera class="mr-2 h-4 w-4 text-blue-500" />
					Update Photo/Receipt
				</label>

				{#if formData.paymentPhotoUrl}
					<div class="mt-4 rounded-lg border border-blue-200 p-3">
						<div class="mb-2 flex items-center justify-between">
							<div class="flex items-center">
								<Camera class="mr-2 h-4 w-4 text-blue-500" />
								<span class="text-sm font-medium text-gray-700">Photo attached</span>
							</div>
							<button
								type="button"
								on:click={removePhoto}
								class="rounded-full p-1 text-gray-400 hover:bg-blue-100 hover:text-blue-500"
							>
								<X class="h-4 w-4" />
							</button>
						</div>
						<div class="relative h-48 w-full overflow-hidden rounded-md bg-blue-50">
							<img
								src={formData.paymentPhotoUrl}
								alt="Payment receipt"
								class="h-full w-full object-contain"
							/>
						</div>
					</div>
				{/if}

				<input
					type="file"
					id="photo"
					on:change={handleFileChange}
					accept="image/*"
					class="w-full rounded-md border border-blue-200 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>

			<!-- Form Actions -->
			<div class="flex flex-col space-y-3 pt-4 sm:flex-row sm:space-y-0 sm:space-x-4">
				<button
					type="button"
					on:click={cancelUpdate}
					class="rounded-md border border-blue-300 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm hover:bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
				>
					Cancel
				</button>
				<button
					type="button"
					on:click={resetForm}
					class="rounded-md border border-blue-300 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm hover:bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
					disabled={!isDirty}
				>
					Reset Changes
				</button>
				<button
					type="submit"
					class="flex-1 rounded-md border border-transparent bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:from-blue-600 hover:to-indigo-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:opacity-75"
					disabled={!isDirty || isSubmitting}
				>
					<div class="flex items-center justify-center">
						<Save class="mr-2 h-4 w-4" />
						{isSubmitting ? 'Saving...' : 'Save Changes'}
					</div>
				</button>
			</div>
		</form>
	</div>
</div>
