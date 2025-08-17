<script>
	import {
		Trash2,
		Edit3,
		Calendar,
		MapPin,
		CreditCard,
		Receipt,
		ChevronRight,
		User,
		ChevronDown,
		ChevronUp,
		DollarSign
	} from 'lucide-svelte';
	import createAssetUrl from '$lib/createAssetUrl';
	import { createEventDispatcher } from 'svelte';
	import { slide } from 'svelte/transition';

	export let paymentCollection;

	const dispatch = createEventDispatcher();

	// UI State
	let isMoreInfoExpanded = false;

	// Format date
	const formatDate = (dateString) => {
		const date = new Date(dateString);
		return new Intl.DateTimeFormat('en-US', {
			day: 'numeric',
			month: 'short',
			year: 'numeric',
			hour: 'numeric',
			minute: 'numeric',
			hour12: true
		}).format(date);
	};

	// Format currency
	const formatCurrency = (amount) => {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'NRS',
			minimumFractionDigits: 2
		}).format(amount);
	};

	// Get payment mode color and icon
	const getPaymentModeInfo = (mode) => {
		switch (mode.toUpperCase()) {
			case 'CASH':
				return {
					color: 'bg-blue-100 text-blue-800 border-blue-200',
					gradient: 'from-blue-50 to-white'
				};
			case 'CHEQUE':
				return {
					color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
					gradient: 'from-indigo-50 to-white'
				};
			case 'BANK_TRANSFER':
				return {
					color: 'bg-sky-100 text-sky-800 border-sky-200',
					gradient: 'from-sky-50 to-white'
				};
			default:
				return {
					color: 'bg-blue-100 text-blue-800 border-blue-200',
					gradient: 'from-blue-50 to-white'
				};
		}
	};

	// Compute hierarchy path
	$: hierarchyPath = paymentCollection.userPath
		? paymentCollection.userPath.map((user) => user.username)
		: [];

	// Handle actions
	const handleDelete = () => {
		dispatch('delete', paymentCollection);
	};

	const handleUpdate = () => {
		dispatch('update', paymentCollection);
	};

	// Payment mode info
	$: paymentModeInfo = getPaymentModeInfo(paymentCollection.paymentMode);
</script>

<div
	class="overflow-hidden rounded-xl border border-blue-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md"
>
	<!-- Main Card Header -->
	<div class={`bg-gradient-to-b ${paymentModeInfo.gradient} p-4`}>
		<!-- Top Row with ID and Actions -->
		<div class="mb-3 flex items-center justify-between">
			<div class="flex items-center space-x-2">
				<span
					class="rounded border border-blue-100 bg-white/80 px-2 py-1 font-mono text-xs text-blue-700 backdrop-blur-sm"
				>
					#{paymentCollection._id.slice(-8)}
				</span>
				<span
					class={`rounded-full px-3 py-1 text-xs font-medium ${paymentModeInfo.color} shadow-sm`}
				>
					{paymentCollection.paymentMode}
				</span>
			</div>
			<div class="flex items-center space-x-1">
				<button
					on:click={handleUpdate}
					class="rounded-full p-2 text-blue-500 transition-colors hover:bg-white hover:text-blue-600 hover:shadow-sm"
					title="Edit payment"
				>
					<Edit3 size={16} />
				</button>
				<button
					on:click={handleDelete}
					class="rounded-full p-2 text-blue-500 transition-colors hover:bg-red-50 hover:text-red-600 hover:shadow-sm"
					title="Delete payment"
				>
					<Trash2 size={16} />
				</button>
			</div>
		</div>

		<!-- Amount Section -->
		<div class="mb-3 flex items-center">
			<div class={`mr-3 rounded-full p-2 ${paymentModeInfo.color.split(' ')[0]} bg-opacity-30`}>
				<DollarSign size={20} class={paymentModeInfo.color.split(' ')[1]} />
			</div>
			<div>
				<h2 class="text-2xl font-bold text-blue-900">{formatCurrency(paymentCollection.amount)}</h2>
				<p class="text-sm text-blue-600">{paymentCollection.distributorName}</p>
			</div>
		</div>
	</div>

	<!-- Key Information Section - Always Visible -->
	<div class="border-t border-blue-100 bg-blue-50/50 p-4">
		<div class="grid grid-cols-1 gap-3 md:grid-cols-2">
			<!-- Address -->
			<div class="flex items-start">
				<MapPin size={16} class="mt-0.5 mr-2 flex-shrink-0 text-blue-500" />
				<span class="text-sm text-blue-700">{paymentCollection.address}</span>
			</div>

			<!-- Date -->
			<div class="flex items-center">
				<Calendar size={16} class="mr-2 flex-shrink-0 text-blue-500" />
				<span class="text-sm text-blue-700">{formatDate(paymentCollection.createdAt)}</span>
			</div>

			<!-- Collector Info -->
			<div class="flex items-center">
				<User size={16} class="mr-2 text-blue-500" />
				<span class="text-sm text-blue-700">Collected by {paymentCollection.userInfo.username}</span
				>
			</div>

			<!-- Payment Mode -->
			<div class="flex items-center">
				<CreditCard size={16} class="mr-2 flex-shrink-0 text-blue-500" />
				<span class="text-sm text-blue-700">Paid via {paymentCollection.paymentMode}</span>
			</div>
		</div>
	</div>

	<!-- Expandable More Details Section -->
	<div class="border-t border-blue-100 p-4">
		<button
			on:click={() => (isMoreInfoExpanded = !isMoreInfoExpanded)}
			class="flex w-full items-center justify-between rounded-lg border border-blue-200 bg-white p-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50"
		>
			<span>More Details</span>
			{#if isMoreInfoExpanded}
				<ChevronUp size={16} />
			{:else}
				<ChevronDown size={16} />
			{/if}
		</button>

		{#if isMoreInfoExpanded}
			<div class="mt-4 space-y-4" transition:slide={{ duration: 300 }}>
				<!-- Remarks Section (if available) -->
				{#if paymentCollection.remarks}
					<div class="rounded-lg border border-blue-100 bg-blue-50/50 p-3">
						<div class="flex items-start">
							<Receipt size={16} class="mt-0.5 mr-2 flex-shrink-0 text-blue-500" />
							<div>
								<h4 class="mb-1 text-sm font-medium text-blue-800">Remarks</h4>
								<p class="text-sm text-blue-700">{paymentCollection.remarks}</p>
							</div>
						</div>
					</div>
				{/if}

				<!-- Payment Photo (if available) -->
				{#if paymentCollection.paymentPhotoUrl}
					<div class="rounded-lg border border-blue-100 bg-blue-50/50 p-3">
						<h4 class="mb-2 text-sm font-medium text-blue-800">Payment Evidence</h4>
						<div class="overflow-hidden rounded-md border border-blue-200 bg-white">
							<img
								src={createAssetUrl(paymentCollection.paymentPhotoUrl)}
								alt="Payment proof"
								class="h-auto w-full object-cover"
							/>
						</div>
					</div>
				{/if}

				<!-- Reporting Line (if available) -->
				{#if hierarchyPath.length > 0}
					<div class="rounded-lg border border-blue-100 bg-blue-50/50 p-3">
						<h4 class="mb-2 text-sm font-medium text-blue-800">Reporting Line</h4>
						<div class="flex flex-wrap items-center text-xs text-blue-600">
							{#each hierarchyPath as user, i}
								<span class="flex items-center">
									{user}
									{#if i < hierarchyPath.length - 1}
										<ChevronRight size={12} class="mx-1 inline text-blue-400" />
									{/if}
								</span>
							{/each}
						</div>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</div>
