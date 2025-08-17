<script>
	import {
		FileText,
		Package,
		Calendar,
		DollarSign,
		Truck,
		AlertCircle,
		Clipboard,
		Users,
		Store,
		Clock
	} from 'lucide-svelte';

	// Props
	export let returnData = {};

	// Format date helper function
	const formatDate = (dateString) => {
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	};

	// Status badge styles
	const getStatusStyles = (status) => {
		switch (status) {
			case 'PENDING':
				return 'bg-yellow-100 text-yellow-800 border-yellow-200';
			case 'APPROVED':
				return 'bg-green-100 text-green-800 border-green-200';
			case 'REJECTED':
				return 'bg-red-100 text-red-800 border-red-200';
			case 'COMPLETED':
				return 'bg-blue-100 text-blue-800 border-blue-200';
			default:
				return 'bg-gray-100 text-gray-800 border-gray-200';
		}
	};
</script>

<div class="overflow-hidden rounded-xl border border-blue-100 bg-white shadow-lg">
	<!-- Header section with gradient -->
	<div class="bg-gradient-to-r from-blue-500 to-blue-700 px-6 py-4 text-white">
		<div class="flex items-center justify-between">
			<div class="flex items-center space-x-2">
				<FileText size={20} />
				<h2 class="text-xl font-bold">Return #{returnData._id.substring(0, 8)}</h2>
			</div>
			<div class="flex items-center">
				<span
					class={`rounded-full px-3 py-1 text-sm font-medium ${getStatusStyles(returnData.status)}`}
				>
					{returnData.status}
				</span>
			</div>
		</div>
		<div class="mt-2 flex items-center space-x-2 text-sm text-blue-100">
			<Clock size={16} />
			<span>Created: {formatDate(returnData.createdAt)}</span>
		</div>
	</div>

	<!-- Main content -->
	<div class="grid grid-cols-1 gap-6 p-6 lg:grid-cols-3">
		<!-- Left column - Return details -->
		<div class="rounded-lg bg-blue-50 p-4">
			<h3 class="mb-4 flex items-center font-semibold text-blue-800">
				<Clipboard class="mr-2" size={18} />
				Return Details
			</h3>

			<div class="space-y-3">
				<div>
					<p class="text-sm text-blue-600">Return Type</p>
					<p class="font-medium">{returnData.returnType?.replace('_', ' ')}</p>
				</div>

				<div>
					<p class="text-sm text-blue-600">Return Date</p>
					<p class="font-medium">{formatDate(returnData.purchaseReturnDate)}</p>
				</div>

				<div>
					<p class="text-sm text-blue-600">Return Reason</p>
					<p class="font-medium">{returnData.returnReason || 'No reason provided'}</p>
				</div>

				<div>
					<p class="text-sm text-blue-600">Total Amount</p>
					<p class="text-lg font-bold text-blue-800">₹{returnData.totalAmount?.toFixed(2)}</p>
				</div>

				{#if returnData.notes}
					<div>
						<p class="text-sm text-blue-600">Notes</p>
						<p class="text-sm italic">{returnData.notes}</p>
					</div>
				{/if}
			</div>
		</div>

		<!-- Middle column - Items details -->
		<div class="lg:col-span-2">
			<h3 class="mb-4 flex items-center font-semibold text-blue-800">
				<Package class="mr-2" size={18} />
				Return Items
			</h3>

			{#if returnData.purchaseReturnItems && returnData.purchaseReturnItems.length > 0}
				<div class="space-y-4">
					{#each returnData.purchaseReturnItems as item}
						<div
							class="rounded-lg border border-blue-200 bg-white p-4 transition-shadow hover:shadow-md"
						>
							<div class="flex items-start justify-between">
								<div>
									<h4 class="text-lg font-semibold">{item.productSnapshot?.name}</h4>
									<p class="text-sm text-gray-600">SKU: {item.productSnapshot?.sku}</p>
								</div>
								<div class="text-right">
									<p class="font-bold text-blue-700">₹{item.totalItemAmount?.toFixed(2)}</p>
									<p class="text-sm">₹{item.price} × {item.quantity}</p>
								</div>
							</div>

							<div class="mt-3 grid grid-cols-2 gap-2 text-sm">
								<div class="flex items-center">
									<span class="mr-1 text-blue-600">Batch:</span>
									{item.batch}
								</div>
								<div class="flex items-center">
									<Calendar size={14} class="mr-1 text-blue-600" />
									<span>Mfg: {formatDate(item.manufacturedDate)}</span>
								</div>
								<div class="col-span-2 flex items-center">
									<AlertCircle size={14} class="mr-1 text-amber-600" />
									<span>Expires: {formatDate(item.expiryDate)}</span>
								</div>
							</div>
						</div>
					{/each}
				</div>
			{:else}
				<div class="rounded-lg bg-blue-50 p-4 text-center">
					<p class="text-blue-700">No return items found</p>
				</div>
			{/if}
		</div>
	</div>

	<!-- Footer with distributor info and path -->
	<div class="border-t border-blue-100 px-6 py-4">
		<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
			<!-- Distributor information -->
			<div>
				<h3 class="mb-3 flex items-center font-semibold text-blue-800">
					<Store class="mr-2" size={18} />
					Distributor
				</h3>

				{#if returnData.distributor}
					<div class="rounded-lg bg-blue-50 p-3">
						<p class="font-medium">{returnData.distributor.businessName}</p>
						<div class="mt-1 text-sm">
							<p>{returnData.distributor.username}</p>
							<p>Email: {returnData.distributor.email}</p>
							<p>Phone: {returnData.distributor.phoneNumber}</p>
						</div>
					</div>
				{/if}

				{#if returnData.supplier && returnData.supplier.length > 0}
					<h3 class="mt-4 mb-3 flex items-center font-semibold text-blue-800">
						<Truck class="mr-2" size={18} />
						Supplier
					</h3>
					<div class="rounded-lg bg-blue-50 p-3">
						<p class="font-medium">{returnData.supplier[0].name}</p>
						<div class="mt-1 text-sm">
							<p>Email: {returnData.supplier[0].email}</p>
							<p>Phone: {returnData.supplier[0].phoneNumber}</p>
						</div>
					</div>
				{/if}
			</div>

			<!-- Distributor Path -->
			<div>
				<h3 class="mb-3 flex items-center font-semibold text-blue-800">
					<Users class="mr-2" size={18} />
					Distributor Path
				</h3>

				{#if returnData.distributorPath && returnData.distributorPath.length > 0}
					<div class="overflow-hidden rounded-lg bg-gradient-to-b from-blue-50 to-white">
						<div class="relative">
							{#each returnData.distributorPath as path, index}
								<div
									class="flex items-start p-3 {index !== returnData.distributorPath.length - 1
										? 'border-b border-blue-100'
										: ''}"
								>
									<div
										class="mr-3 flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-medium text-blue-700"
									>
										{index + 1}
									</div>
									<div>
										<p class="font-medium">{path.username}</p>
										<div class="text-sm text-gray-600">
											<p>Role: <span class="font-medium text-blue-700">{path.role}</span></p>
											<p class="text-xs">{path.email} | {path.phoneNumber}</p>
										</div>
									</div>
								</div>
							{/each}
							<!-- Vertical connector line -->
							<div class="absolute top-6 bottom-6 left-[1.1rem] -z-10 w-0.5 bg-blue-200"></div>
						</div>
					</div>
				{:else}
					<div class="rounded-lg bg-blue-50 p-4 text-center">
						<p class="text-blue-700">No distributor path available</p>
					</div>
				{/if}
			</div>
		</div>

		<!-- Tenant info -->
		{#if returnData.tenant && returnData.tenant.length > 0}
			<div class="mt-4 text-center text-sm text-blue-600">
				<p>Tenant: {returnData.tenant[0].name}</p>
			</div>
		{/if}
	</div>
</div>
