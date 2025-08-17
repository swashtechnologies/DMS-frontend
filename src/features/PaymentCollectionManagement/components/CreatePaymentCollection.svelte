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

	// Create dispatcher
	const dispatch = createEventDispatcher();

	// Account options for the dropdown
	const accountOptions = [
		'Savings',
		'Current',
		'Fixed Deposit',
		'Recurring Deposit',
		'Loan',
		'GSI' // Government Securities Investment,
		
	];

	const bankOptions = [
		// Class A: Commercial Banks
		'Agriculture Development Bank Ltd.',
		'Citizens Bank International Ltd.',
		'Everest Bank Ltd.',
		'Global IME Bank Ltd.',
		'Himalayan Bank Ltd.',
		'Kumari Bank Ltd.',
		'Laxmi Sunrise Bank Ltd.',
		'Machhapuchchhre Bank Ltd.',
		'Nabil Bank Ltd.',
		'Nepal Bank Ltd.',
		'Nepal Investment Mega Bank Ltd.',
		'Nepal SBI Bank Ltd.',
		'NIC Asia Bank Ltd.',
		'NMB Bank Ltd.',
		'Prabhu Bank Ltd.',
		'Prime Commercial Bank Ltd.',
		'Rastriya Banijya Bank Ltd.',
		'Sanima Bank Ltd.',
		'Siddhartha Bank Ltd.',
		'Standard Chartered Bank Nepal Ltd.',

		// Class B: Development Banks
		'Garima Bikas Bank Ltd.',
		'Jyoti Bikas Bank Ltd.',
		'Kamana Sewa Bikas Bank Ltd.',
		'Lumbini Bikas Bank Ltd.',
		'Mahalaxmi Bikas Bank Ltd.',
		'Muktinath Bikas Bank Ltd.',
		'Shangri-la Development Bank Ltd.',
		'Shine Resunga Development Bank Ltd.',
		'Sindhu Bikas Bank Ltd.',
		'Saptakoshi Development Bank Ltd.'
	];

	// Initialize empty form data for creation
	let formData = {
		distributorName: '',
		address: '',
		accountOf: '',
		paymentMode: 'CASH',
		bankName: '',
		chequeNumber: '',
		amount: '',
		remarks: '',
		photo: null
	};

	let paymentPhotoUrl = null;
	let isSubmitting = false;
	let photo;

	// Watch for payment mode changes
	$: showBankDetails = formData.paymentMode === 'CHEQUE';

	const handleSubmit = () => {
		isSubmitting = true;
		console.log('Creating new payment:', formData, photo);

		const data = new FormData();

		// Only append keys that are not null, undefined, or empty strings
		for (const [key, value] of Object.entries(formData)) {
			if (
				value !== null &&
				value !== undefined &&
				(typeof value !== 'string' || value.trim() !== '')
			) {
				data.append(key, value);
			}
		}

		// Append photo only if it's a valid File object
		if (photo instanceof File) {
			data.append('photo', photo);
		}

		// Dispatch create event
		dispatch('create', data);

		isSubmitting = false;

		// Reset form after successful creation
		resetForm();
	};

	const handleFileChange = (event) => {
		const file = event.target.files[0];
		if (file) {
			photo = file;
			formData.photo = file;
			paymentPhotoUrl = URL.createObjectURL(file);
		}
	};

	const cancelCreate = () => {
		dispatch('cancel');
	};

	const resetForm = () => {
		// Clear all form fields
		formData = {
			distributorName: '',
			address: '',
			accountOf: '',
			paymentMode: 'CASH',
			bankName: '',
			chequeNumber: '',
			amount: '',
			remarks: '',
			photo: null
		};

		// Clear photo
		if (paymentPhotoUrl && paymentPhotoUrl.startsWith('blob:')) {
			URL.revokeObjectURL(paymentPhotoUrl);
			paymentPhotoUrl = null;
		}

		// Reset file input
		const fileInput = document.getElementById('photo');
		if (fileInput) {
			fileInput.value = '';
		}
	};
</script>

<div class="min-h-screen bg-blue-50 px-4 py-8 sm:px-6 lg:px-8">
	<div class="mx-auto max-w-md overflow-hidden rounded-xl bg-white shadow-lg md:max-w-2xl">
		<div class="bg-gradient-to-r from-blue-500 to-indigo-600 p-6">
			<div class="flex items-center justify-center">
				<CreditCard class="mr-2 h-8 w-8 text-white" />
				<h2 class="text-2xl font-bold text-white">New Payment Collection</h2>
			</div>
		</div>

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
					placeholder="Enter distributor address"
					class="w-full rounded-md border border-blue-200 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				></textarea>
			</div>

			<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
				<!-- Account Of (now as dropdown) -->
				<div class="space-y-2">
					<label for="accountOf" class="flex items-center text-sm font-medium text-gray-700">
						<Building class="mr-2 h-4 w-4 text-blue-500" />
						Account Of
					</label>
					<select
						id="accountOf"
						bind:value={formData.accountOf}
						class="w-full rounded-md border border-blue-200 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					>
						<option value="" disabled selected>Select account type</option>
						{#each accountOptions as account}
							<option value={account}>{account}</option>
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
					<!-- Bank Name (now as dropdown) -->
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
							<option value="" disabled selected>Select bank</option>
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
					placeholder="Add any additional notes here"
					class="w-full rounded-md border border-blue-200 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				></textarea>
			</div>

			<!-- Photo Upload -->
			<div class="space-y-2">
				<label for="photo" class="flex items-center text-sm font-medium text-gray-700">
					<Camera class="mr-2 h-4 w-4 text-blue-500" />
					Upload Photo/Receipt
				</label>
				<input
					type="file"
					id="photo"
					on:change={handleFileChange}
					accept="image/*"
					class="w-full rounded-md border border-blue-200 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>

				{#if paymentPhotoUrl}
					<div class="mt-4 rounded-lg border border-blue-200 p-3">
						<div class="mb-2 flex items-center justify-between">
							<div class="flex items-center">
								<Camera class="mr-2 h-4 w-4 text-blue-500" />
								<span class="text-sm font-medium text-gray-700">Photo attached</span>
							</div>
							<button
								type="button"
								on:click={() => {
									if (paymentPhotoUrl && paymentPhotoUrl.startsWith('blob:')) {
										URL.revokeObjectURL(paymentPhotoUrl);
									}
									paymentPhotoUrl = null;
									formData.photo = null;
									document.getElementById('photo').value = '';
								}}
								class="rounded-full p-1 text-gray-400 hover:bg-blue-100 hover:text-blue-500"
							>
								<X class="h-4 w-4" />
							</button>
						</div>
						<div class="relative h-48 w-full overflow-hidden rounded-md bg-blue-50">
							<img
								src={paymentPhotoUrl}
								alt="Payment receipt"
								class="h-full w-full object-contain"
							/>
						</div>
					</div>
				{/if}
			</div>

			<!-- Form Actions -->
			<div class="flex space-x-4 pt-4">
				<button
					type="button"
					on:click={cancelCreate}
					class="flex-1 rounded-md border border-blue-300 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm hover:bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
				>
					Cancel
				</button>
				<button
					type="button"
					on:click={resetForm}
					class="flex-1 rounded-md border border-blue-300 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm hover:bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
				>
					Clear Form
				</button>
				<button
					type="submit"
					disabled={isSubmitting}
					class="flex-1 rounded-md border border-transparent bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:from-blue-600 hover:to-indigo-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:opacity-75"
				>
					{isSubmitting ? 'Creating...' : 'Create Payment'}
				</button>
			</div>
		</form>
	</div>
</div>
