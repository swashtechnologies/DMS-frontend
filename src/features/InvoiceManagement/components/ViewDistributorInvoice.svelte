<script>
	import { Calendar, DollarSign, Package, Clock, CheckCircle, AlertCircle } from 'lucide-svelte';

	// In a real app, this would be passed as a prop
	export let invoice = {
		tenantId: { _id: '67c51f9590175f7920c9ead6', name: 'Tenant A' },
		invoiceNumber: 'INV-1001',
		supplierId: { _id: '67c68bfdca6435edc81dfe15', name: 'Supplier A' },
		distributorId: { _id: '67c9567a15514b0e345b7e39', name: 'Distributor B' },
		status: 'PENDING',
		invoicedDate: new Date('2025-03-06T00:00:00.000Z'),
		invoicedItems: [
			{
				productId: '67c9575e15514b0e345b7e63',
				productSnapshot: {
					name: 'Washing Machine',
					sku: 'WAS-81556A91',
					price: 100
				},
				batch: 'BAT-1',
				expiryDate: new Date('2025-04-30T00:00:00.000Z'),
				manufacturedDate: new Date('2025-03-06T00:00:00.000Z'),
				price: 100,
				quantity: 3
			}
		],
		totalAmount: 300,
		discountType: 'fixed',
		discountValue: 1,
		paymentStatus: 'PENDING',
		paidAmount: 0,
		createdAt: new Date('2025-03-06T13:03:41.942Z'),
		updatedAt: new Date('2025-03-06T13:03:41.942Z')
	};

	// Format date to a readable format
	function formatDate(date) {
		return new Date(date).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}

	// Calculate final amount after discount
	const finalAmount =
		invoice.totalAmount -
		(invoice.discountType === 'fixed'
			? invoice.discountValue
			: (invoice.totalAmount * invoice.discountValue) / 100);

	// Determine status color
	function getStatusColor(status) {
		switch (status) {
			case 'COMPLETED':
				return 'bg-green-100 text-green-800';
			case 'PENDING':
				return 'bg-amber-100 text-amber-800';
			case 'CANCELLED':
				return 'bg-red-100 text-red-800';
			default:
				return 'bg-gray-100 text-gray-800';
		}
	}

	// Determine payment status color
	function getPaymentStatusColor(status) {
		switch (status) {
			case 'PAID':
				return 'bg-green-100 text-green-800';
			case 'PENDING':
				return 'bg-amber-100 text-amber-800';
			case 'FAILED':
				return 'bg-red-100 text-red-800';
			default:
				return 'bg-gray-100 text-gray-800';
		}
	}
</script>

<div class="mx-auto max-w-2xl overflow-hidden rounded-xl border border-gray-100 bg-white shadow-md">
	<!-- Invoice Header -->
	<div class="bg-gradient-to-r from-blue-500 to-indigo-600 p-6">
		<div class="flex items-center justify-between">
			<div>
				<h1 class="text-2xl font-bold text-white">{invoice.invoiceNumber}</h1>
				<div class="mt-1 flex items-center text-blue-100">
					<Calendar class="mr-1 h-4 w-4" />
					<span>{formatDate(invoice.invoicedDate)}</span>
				</div>
			</div>
			<div class="flex flex-col items-end">
				<span class="text-xs font-medium text-blue-100 uppercase">Total</span>
				<div class="flex items-center text-2xl font-bold text-white">
					<DollarSign class="mr-1 h-5 w-5" />
					{finalAmount.toFixed(2)}
				</div>
			</div>
		</div>
	</div>

	<!-- Status Badges -->
	<div class="flex flex-wrap gap-2 px-6 pt-4">
		<span
			class={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(invoice.status)}`}
		>
			{#if invoice.status === 'PENDING'}
				<Clock class="mr-1 h-3 w-3" />
			{:else}
				<CheckCircle class="mr-1 h-3 w-3" />
			{/if}
			{invoice.status}
		</span>
		<span
			class={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getPaymentStatusColor(invoice.paymentStatus)}`}
		>
			{#if invoice.paymentStatus === 'PENDING'}
				<AlertCircle class="mr-1 h-3 w-3" />
			{:else}
				<DollarSign class="mr-1 h-3 w-3" />
			{/if}
			{invoice.paymentStatus}
		</span>
	</div>

	<!-- Invoice Details -->
	<div class="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
		<div class="flex flex-col">
			<span class="text-sm font-medium text-gray-500">From Supplier</span>
			<span class="text-base font-semibold text-gray-900">ID: {invoice.supplierId.name}</span>
		</div>
		<div class="flex flex-col">
			<span class="text-sm font-medium text-gray-500">To Distributor</span>
			<span class="text-base font-semibold text-gray-900">ID: {invoice.distributorId.businessName}</span>
		</div>
	</div>

	<!-- Invoice Items -->
	<div class="px-6 pb-4">
		<h2 class="mb-3 text-lg font-semibold text-gray-900">Items</h2>
		{#each invoice.invoicedItems as item}
			<div class="mb-3 rounded-lg border border-gray-200 p-4">
				<div class="mb-2 flex items-start justify-between">
					<div>
						<h3 class="text-base font-medium text-gray-900">{item.productSnapshot.name}</h3>
						<p class="text-sm text-gray-500">SKU: {item.productSnapshot.sku}</p>
					</div>
					<div class="text-right">
						<span class="text-sm font-medium text-gray-500">Quantity</span>
						<p class="text-base font-semibold text-gray-900">{item.quantity} units</p>
					</div>
				</div>
				<div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
					<div class="flex items-center text-xs text-gray-600">
						<Package class="mr-1 h-3 w-3 text-gray-400" />
						Batch: {item.batch}
					</div>
					<div class="flex items-center text-xs text-gray-600">
						<Calendar class="mr-1 h-3 w-3 text-gray-400" />
						Expires: {formatDate(item.expiryDate)}
					</div>
					<div class="col-span-2 flex items-center text-xs text-gray-600 sm:col-span-1">
						<DollarSign class="mr-1 h-3 w-3 text-gray-400" />
						Unit: {item.price.toFixed(2)}
					</div>
				</div>
			</div>
		{/each}
	</div>

	<!-- Invoice Summary -->
	<div class="mt-2 px-6 pb-6">
		<div class="border-t border-gray-200 pt-4">
			<div class="flex items-center justify-between py-1">
				<span class="text-sm text-gray-600">Subtotal</span>
				<span class="text-sm font-medium">${invoice.totalAmount.toFixed(2)}</span>
			</div>
			<div class="flex items-center justify-between py-1">
				<span class="text-sm text-gray-600">Discount ({invoice.discountType})</span>
				<span class="text-sm font-medium text-red-600">-${invoice.discountValue.toFixed(2)}</span>
			</div>
			<div class="mt-2 flex items-center justify-between border-t border-gray-200 py-2">
				<span class="text-base font-semibold text-gray-900">Total Due</span>
				<span class="text-base font-bold text-blue-600">${finalAmount.toFixed(2)}</span>
			</div>
		</div>
	</div>

	<!-- Footer -->
	<div class="border-t border-gray-200 bg-gray-50 px-6 py-3 text-xs text-gray-500">
		<div class="flex items-center justify-between">
			<span>Created: {formatDate(invoice.createdAt)}</span>
			<span>Last Updated: {formatDate(invoice.updatedAt)}</span>
		</div>
	</div>
</div>
