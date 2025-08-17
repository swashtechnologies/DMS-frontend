<script>
	import { onMount } from 'svelte';

	// Component state
	export let purchaseReturn = null;
	let loading = false;
	let error = null;
	let activeTab = 'details';

	// Format date to a readable string
	const formatDate = (dateString) => {
		const date = new Date(dateString);
		return new Intl.DateTimeFormat('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		}).format(date);
	};

	// Format currency
	const formatCurrency = (amount) => {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'USD'
		}).format(amount);
	};

	// Get status badge class
	const getStatusClass = (status) => {
		switch (status) {
			case 'PENDING':
				return 'bg-yellow-100 text-yellow-800';
			case 'APPROVED':
				return 'bg-green-100 text-green-800';
			case 'REJECTED':
				return 'bg-red-100 text-red-800';
			case 'CANCELLED':
				return 'bg-gray-100 text-gray-800';
			default:
				return 'bg-blue-100 text-blue-800';
		}
	};

	// Tab handling
	const setActiveTab = (tab) => {
		activeTab = tab;
	};
</script>

<div class="mx-auto max-w-6xl overflow-hidden rounded-lg bg-white shadow-lg">
	<!-- Header with blue gradient -->
	<div class="bg-gradient-to-r from-blue-500 to-blue-700 px-6 py-4">
		<div class="flex items-center justify-between">
			<h1 class="text-2xl font-semibold text-white">Purchase Return Details</h1>
			{#if purchaseReturn}
				<div class="flex items-center space-x-2">
					<span
						class="rounded-full px-3 py-1 text-sm font-medium {getStatusClass(
							purchaseReturn.status
						)}"
					>
						{purchaseReturn.status}
					</span>
					<span class="text-sm text-white">
						{formatDate(purchaseReturn.purchaseReturnDate)}
					</span>
				</div>
			{/if}
		</div>
	</div>

	<!-- Loading and error states -->
	{#if loading}
		<div class="flex h-64 items-center justify-center">
			<div class="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-700"></div>
		</div>
	{:else if error}
		<div class="p-6 text-center">
			<div class="font-medium text-red-600">Error: {error}</div>
			<button class="mt-4 rounded-md bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700">
				Retry
			</button>
		</div>
	{:else if purchaseReturn}
		<!-- Tabs navigation -->
		<div class="border-b border-gray-200">
			<nav class="-mb-px flex px-6">
				<button
					class="border-b-2 px-4 py-4 text-sm font-medium {activeTab === 'details'
						? 'border-blue-500 text-blue-600'
						: 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}"
					on:click={() => setActiveTab('details')}
				>
					Return Details
				</button>
				<button
					class="border-b-2 px-4 py-4 text-sm font-medium {activeTab === 'items'
						? 'border-blue-500 text-blue-600'
						: 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}"
					on:click={() => setActiveTab('items')}
				>
					Return Items
				</button>
			</nav>
		</div>

		<!-- Content based on active tab -->
		<div class="p-6">
			{#if activeTab === 'details'}
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
					<div class="space-y-4">
						<div>
							<h3 class="text-sm font-medium text-gray-500">Return Type</h3>
							<p class="text-md mt-1 text-gray-900">{purchaseReturn.returnType}</p>
						</div>

						<div>
							<h3 class="text-sm font-medium text-gray-500">Return Reason</h3>
							<p class="text-md mt-1 text-gray-900">{purchaseReturn.returnReason}</p>
						</div>

						{#if purchaseReturn.notes}
							<div>
								<h3 class="text-sm font-medium text-gray-500">Notes</h3>
								<p class="text-md mt-1 text-gray-900">{purchaseReturn.notes}</p>
							</div>
						{/if}

						<div>
							<h3 class="text-sm font-medium text-gray-500">Total Amount</h3>
							<p class="mt-1 text-xl font-semibold text-blue-700">
								{formatCurrency(purchaseReturn.totalAmount)}
							</p>
						</div>
					</div>

					<div class="space-y-4">
						<div>
							<h3 class="text-sm font-medium text-gray-500">Return Date</h3>
							<p class="text-md mt-1 text-gray-900">
								{formatDate(purchaseReturn.purchaseReturnDate)}
							</p>
						</div>

						{#if purchaseReturn.approvedBy}
							<div>
								<h3 class="text-sm font-medium text-gray-500">Approved By</h3>
								<p class="text-md mt-1 text-gray-900">ID: {purchaseReturn.approvedBy}</p>
							</div>

							<div>
								<h3 class="text-sm font-medium text-gray-500">Approval Date</h3>
								<p class="text-md mt-1 text-gray-900">{formatDate(purchaseReturn.approvedDate)}</p>
							</div>
						{/if}

						{#if purchaseReturn.returnType === 'INVOICE_BASED'}
							<div>
								<h3 class="text-sm font-medium text-gray-500">Original Invoice</h3>
								<p class="text-md mt-1 text-gray-900">ID: {purchaseReturn.purchaseInvoiceId}</p>
							</div>
						{/if}
					</div>
				</div>

				<!-- Relationships -->
				<div class="mt-8">
					<h3 class="mb-4 text-lg font-medium text-gray-900">Related Information</h3>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
						<div class="rounded-lg bg-gray-50 p-4">
							<h4 class="text-sm font-medium text-gray-500">Supplier</h4>
							<p class="text-md mt-1 text-gray-900">ID: {purchaseReturn.supplierId.name}</p>
						</div>

						<div class="rounded-lg bg-gray-50 p-4">
							<h4 class="text-sm font-medium text-gray-500">Distributor</h4>
							<p class="text-md mt-1 text-gray-900">
								ID: {purchaseReturn.distributorId.businessName}
							</p>
						</div>

						<div class="rounded-lg bg-gray-50 p-4">
							<h4 class="text-sm font-medium text-gray-500">Tenant</h4>
							<p class="text-md mt-1 text-gray-900">ID: {purchaseReturn.tenantId.name}</p>
						</div>
					</div>
				</div>
			{:else if activeTab === 'items'}
				<div class="overflow-x-auto">
					<table class="min-w-full divide-y divide-gray-200">
						<thead class="bg-gray-50">
							<tr>
								<th
									scope="col"
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>Product</th
								>
								<th
									scope="col"
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>Batch</th
								>
								<th
									scope="col"
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>Dates</th
								>
								<th
									scope="col"
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>Price</th
								>
								<th
									scope="col"
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>Quantity</th
								>
								<th
									scope="col"
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
									>Total</th
								>
							</tr>
						</thead>
						<tbody class="divide-y divide-gray-200 bg-white">
							{#each purchaseReturn.purchaseReturnItems as item, i}
								<tr class={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
									<td class="px-6 py-4 whitespace-nowrap">
										<div class="text-sm font-medium text-gray-900">{item.productSnapshot.name}</div>
										<div class="text-sm text-gray-500">SKU: {item.productSnapshot.sku}</div>
										<div class="text-xs text-gray-400">ID: {item.productId}</div>
									</td>
									<td class="px-6 py-4 whitespace-nowrap">
										<div class="text-sm text-gray-900">{item.batch}</div>
									</td>
									<td class="px-6 py-4 whitespace-nowrap">
										<div class="text-sm text-gray-500">
											Mfg: {formatDate(item.manufacturedDate).split(',')[0]}
										</div>
										<div class="text-sm text-gray-500">
											Exp: {formatDate(item.expiryDate).split(',')[0]}
										</div>
									</td>
									<td class="px-6 py-4 text-sm whitespace-nowrap text-gray-900">
										{formatCurrency(item.price)}
									</td>
									<td class="px-6 py-4 text-sm whitespace-nowrap text-gray-900">
										{item.quantity}
									</td>
									<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-blue-700">
										{formatCurrency(item.totalItemAmount)}
									</td>
								</tr>
							{/each}
						</tbody>
						<tfoot>
							<tr class="bg-gray-50">
								<td colspan="5" class="px-6 py-4 text-right text-sm font-medium text-gray-900"
									>Total Return Amount</td
								>
								<td class="px-6 py-4 text-sm font-bold whitespace-nowrap text-blue-700">
									{formatCurrency(purchaseReturn.totalAmount)}
								</td>
							</tr>
						</tfoot>
					</table>
				</div>
			{/if}
		</div>

		<!-- Footer actions -->
		<div class="flex justify-end space-x-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
			<button
				class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
			>
				Print
			</button>

			<!--
            {#if purchaseReturn.status === 'PENDING'}
				<button
					class="rounded-md border border-transparent bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:outline-none"
				>
					Cancel Return
				</button>
				<button
					class="rounded-md border border-transparent bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:outline-none"
				>
					Approve Return
				</button>
			{/if}
        -->
		</div>
	{/if}
</div>
