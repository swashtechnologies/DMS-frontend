<script>
	import {
		Calendar,
		Box,
		Truck,
		FileText,
		AlertCircle,
		CreditCard,
		CheckCircle2,
		Clock,
		X,
		User,
		UserCog,
		Building,
		ClipboardList,
		Banknote,
		Edit3,
		Trash2,
		MoreVertical
	} from 'lucide-svelte';
	import { createEventDispatcher } from 'svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	const dispatch = createEventDispatcher();

	// Component props
	export let invoice;
	let onUpdate = (invoice) => {
		dispatch('update', invoice);
	};
	let onDelete = (invoice) => {
		dispatch('delete', invoice);
	};
	export let canUpdate = true;
	export let canDelete = $userStore.role == 'ADMIN';

	// Action menu state
	let showActionMenu = false;

	// Format date function
	const formatDate = (dateString) => {
		if (!dateString) return 'N/A';
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	};

	// Calculate final amount (with discount applied)
	$: discountAmount =
		invoice.discountType === 'percentage'
			? invoice.totalAmount * (invoice.discountValue / 100)
			: invoice.discountValue;

	$: finalAmount = invoice.totalAmount - discountAmount;
	$: remainingAmount = finalAmount - invoice.paidAmount;

	// Status background colors
	$: statusColor =
		{
			PENDING: 'bg-amber-100 text-amber-700',
			COMPLETED: 'bg-emerald-100 text-emerald-700',
			CANCELLED: 'bg-red-100 text-red-700',
			PARTIAL: 'bg-blue-100 text-blue-700'
		}[invoice.status] || 'bg-gray-100 text-gray-700';

	// Payment status background colors
	$: paymentStatusColor =
		{
			PENDING: 'bg-amber-100 text-amber-700',
			COMPLETED: 'bg-emerald-100 text-emerald-700',
			PARTIAL: 'bg-blue-100 text-blue-700'
		}[invoice.paymentStatus] || 'bg-gray-100 text-gray-700';
</script>

<div class="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-lg">
	<!-- Header with gradient -->
	<div class="bg-gradient-to-r from-blue-500 to-blue-600 p-4 text-white">
		<div class="flex items-center justify-between">
			<div class="flex items-center space-x-2">
				<FileText size={20} />
				<h3 class="text-lg font-semibold">Invoice #{invoice.invoiceNumber}</h3>
			</div>
			<div class="flex items-center space-x-3">
				<span class={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor}`}>
					{invoice.status}
				</span>
				<span class="text-sm opacity-80">{formatDate(invoice.invoicedDate)}</span>

				<!-- Action menu button -->
				<div class="relative">
					<button
						class="focus:ring-opacity-50 rounded-full p-1 hover:bg-blue-600 focus:ring-2 focus:ring-blue-300 focus:outline-none"
						on:click={() => (showActionMenu = !showActionMenu)}
						aria-label="Invoice actions"
					>
						<MoreVertical size={18} />
					</button>

					<!-- Dropdown menu -->
					{#if showActionMenu}
						<div
							class="ring-opacity-5 absolute right-0 z-10 mt-2 w-48 rounded-md bg-white py-1 shadow-lg ring-1 ring-black"
							on:mouseleave={() => (showActionMenu = false)}
						>
							{#if canUpdate}
								<button
									class="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
									on:click={() => {
										onUpdate(invoice);
										showActionMenu = false;
									}}
								>
									<Edit3 size={16} class="mr-2 text-blue-500" />
									Update Invoice
								</button>
							{/if}

							{#if canDelete}
								<button
									class="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50"
									on:click={() => {
										if (
											confirm(`Are you sure you want to delete invoice #${invoice.invoiceNumber}?`)
										) {
											onDelete(invoice);
										}
										showActionMenu = false;
									}}
								>
									<Trash2 size={16} class="mr-2" />
									Delete Invoice
								</button>
							{/if}
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>

	<!-- Invoice Info Section -->
	<div class="border-b border-gray-100 p-4">
		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<!-- Supplier Info -->
			<div class="rounded-lg bg-blue-50 p-3">
				<div class="mb-2 flex items-center space-x-2 text-blue-700">
					<Building size={16} />
					<h4 class="font-medium">Supplier</h4>
				</div>
				<div class="pl-6">
					<p class="font-medium text-gray-800">{invoice.supplier.name}</p>
					<p class="text-sm text-gray-600">{invoice.supplier.email}</p>
					<p class="text-sm text-gray-600">{invoice.supplier.phoneNumber}</p>
					<p class="text-sm text-gray-600">{invoice.supplier.address}, {invoice.supplier.city}</p>
				</div>
			</div>

			<!-- Distributor Info -->
			<div class="rounded-lg bg-blue-50 p-3">
				<div class="mb-2 flex items-center space-x-2 text-blue-700">
					<User size={16} />
					<h4 class="font-medium">Distributor</h4>
				</div>
				<div class="pl-6">
					<p class="font-medium text-gray-800">{invoice.distributor.username}</p>
					<p class="text-sm text-gray-600">{invoice.distributor.email}</p>
					<p class="text-sm text-gray-600">{invoice.distributor.phoneNumber}</p>
				</div>
			</div>
		</div>
	</div>

	<!-- Invoiced Items Section -->
	<div class="p-4">
		<div class="mb-3 flex items-center space-x-2 text-blue-700">
			<ClipboardList size={16} />
			<h4 class="font-medium">Invoiced Items</h4>
		</div>
		<div class="overflow-x-auto">
			<table class="min-w-full divide-y divide-gray-200">
				<thead class="bg-gray-50">
					<tr>
						<th
							class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
							>Product</th
						>
						<th
							class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
							>Batch</th
						>
						<th
							class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
							>Expiry</th
						>
						<th
							class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
							>Price</th
						>
						<th
							class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
							>Qty</th
						>
						<th
							class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
							>Total</th
						>
					</tr>
				</thead>
				<tbody class="divide-y divide-gray-200 bg-white">
					{#each invoice.invoicedItems as item}
						<tr class="hover:bg-blue-50">
							<td class="px-4 py-3 whitespace-nowrap">
								<div class="font-medium text-gray-800">{item.productSnapshot.name}</div>
								<div class="text-xs text-gray-500">SKU: {item.productSnapshot.sku}</div>
							</td>
							<td class="px-4 py-3 text-sm whitespace-nowrap text-gray-700">{item.batch}</td>
							<td class="px-4 py-3 text-sm whitespace-nowrap text-gray-700"
								>{formatDate(item.expiryDate)}</td
							>
							<td class="px-4 py-3 text-sm whitespace-nowrap text-gray-700"
								>₹{item.price.toFixed(2)}</td
							>
							<td class="px-4 py-3 text-sm whitespace-nowrap text-gray-700">{item.quantity}</td>
							<td class="px-4 py-3 text-sm font-medium whitespace-nowrap text-gray-900"
								>₹{(item.price * item.quantity).toFixed(2)}</td
							>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<!-- Payment Details Section -->
		<div class="mt-6 flex flex-col justify-between md:flex-row">
			<!-- Notes Section -->
			{#if invoice.notes}
				<div class="mb-4 pr-4 md:mb-0 md:w-1/2">
					<div class="mb-2 flex items-center space-x-2 text-blue-700">
						<AlertCircle size={16} />
						<h4 class="font-medium">Notes</h4>
					</div>
					<div class="rounded-lg bg-gray-50 p-3">
						<p class="text-sm text-gray-700">{invoice.notes}</p>
					</div>
				</div>
			{/if}

			<!-- Payment Summary -->
			<div class="rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 p-4 md:w-1/2">
				<div class="mb-3 flex items-center space-x-2 text-blue-700">
					<Banknote size={16} />
					<h4 class="font-medium">Payment Summary</h4>
				</div>

				<div class="space-y-2">
					<div class="flex justify-between">
						<span class="text-gray-600">Subtotal:</span>
						<span class="font-medium">₹{invoice.totalAmount.toFixed(2)}</span>
					</div>

					{#if invoice.discountValue > 0}
						<div class="flex justify-between">
							<span class="text-gray-600">
								Discount ({invoice.discountType === 'percentage'
									? `${invoice.discountValue}%`
									: 'Fixed'}):
							</span>
							<span class="font-medium text-red-600">-₹{discountAmount.toFixed(2)}</span>
						</div>
					{/if}

					<div class="flex justify-between border-t border-gray-200 pt-2">
						<span class="font-medium text-gray-700">Final Amount:</span>
						<span class="text-lg font-bold text-blue-800">₹{finalAmount.toFixed(2)}</span>
					</div>

					<div class="flex justify-between pt-1">
						<span class="text-gray-600">Paid Amount:</span>
						<span class="font-medium text-green-600">₹{invoice.paidAmount.toFixed(2)}</span>
					</div>

					{#if remainingAmount > 0}
						<div class="flex justify-between pt-1">
							<span class="text-gray-600">Remaining:</span>
							<span class="font-medium text-red-600">₹{remainingAmount.toFixed(2)}</span>
						</div>
					{/if}

					<div class="flex justify-end pt-2">
						<span class={`rounded-full px-3 py-1 text-xs font-semibold ${paymentStatusColor}`}>
							{invoice.paymentStatus}
						</span>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Distribution Path Section -->
	{#if invoice.distributorPath && invoice.distributorPath.length > 0}
		<div class="border-t border-gray-100 p-4">
			<div class="mb-3 flex items-center space-x-2 text-blue-700">
				<UserCog size={16} />
				<h4 class="font-medium">Distribution Path</h4>
			</div>

			<div class="flex flex-wrap gap-2">
				{#each invoice.distributorPath as member, index}
					<div class="flex items-center rounded-lg bg-blue-50 px-3 py-2">
						<div
							class="mr-2 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs text-white"
						>
							{index + 1}
						</div>
						<div>
							<p class="text-sm font-medium text-gray-800">{member.username}</p>
							<p class="text-xs text-gray-500">{member.role}</p>
						</div>
					</div>
					{#if index < invoice.distributorPath.length - 1}
						<div class="flex items-center px-1">
							<div class="h-0.5 w-3 bg-blue-300"></div>
						</div>
					{/if}
				{/each}
			</div>
		</div>
	{/if}

	<!-- Footer with metadata -->
	<div class="border-t border-gray-100 bg-gray-50 p-3 text-xs text-gray-500">
		<div class="flex flex-wrap items-center justify-between">
			<div class="flex flex-col sm:flex-row sm:space-x-4">
				<div>Created: {formatDate(invoice.createdAt)}</div>
				<div>Last Updated: {formatDate(invoice.updatedAt)}</div>
				<div>ID: {invoice._id}</div>
			</div>

			<!-- Action buttons for larger screens -->
			<div class="mt-2 hidden space-x-2 sm:mt-0 sm:flex">
				{#if canUpdate}
					<button
						class="flex items-center rounded bg-blue-100 px-3 py-1 text-blue-700 transition-colors hover:bg-blue-200"
						on:click={() => onUpdate(invoice)}
					>
						<Edit3 size={14} class="mr-1" />
						<span class="text-xs font-medium">Update</span>
					</button>
				{/if}

				{#if canDelete}
					<button
						class="flex items-center rounded bg-red-100 px-3 py-1 text-red-700 transition-colors hover:bg-red-200"
						on:click={() => {
							onDelete(invoice);
						}}
					>
						<Trash2 size={14} class="mr-1" />
						<span class="text-xs font-medium">Delete</span>
					</button>
				{/if}
			</div>
		</div>
	</div>
</div>
