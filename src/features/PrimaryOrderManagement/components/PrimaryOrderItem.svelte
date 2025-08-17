<script>
	import { createEventDispatcher } from 'svelte';
	import createAssetUrl from '$lib/createAssetUrl';

	export let order;

	const dispatch = createEventDispatcher();

	let expanded = false;

	function handleUpdate() {
		dispatch('update', order);
	}

	function handleDelete() {
		dispatch('delete', order);
	}

	function toggleExpanded() {
		expanded = !expanded;
	}

	function formatDate(dateString) {
		return new Date(dateString).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	function getStatusColor(status) {
		const colors = {
			PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
			APPROVED: 'bg-green-100 text-green-800 border-green-200',
			REJECTED: 'bg-red-100 text-red-800 border-red-200',
			PROCESSING: 'bg-blue-100 text-blue-800 border-blue-200',
			COMPLETED: 'bg-purple-100 text-purple-800 border-purple-200'
		};
		return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
	}

	function formatCurrency(amount) {
		return new Intl.NumberFormat('en-IN', {
			style: 'currency',
			currency: 'INR'
		}).format(amount);
	}
</script>

<div
	class="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
>
	<!-- Order Header -->
	<div
		class="flex flex-col items-start justify-between gap-2 bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white sm:flex-row sm:items-center"
	>
		<div class="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
			<h3 class="text-xl font-semibold">Order #{order._id.slice(-8).toUpperCase()}</h3>
			<span
				class="rounded-full border px-3 py-1 text-xs font-semibold tracking-wider uppercase {getStatusColor(
					order.status
				)}"
			>
				{order.status}
			</span>
		</div>
		<div class="text-sm opacity-90">
			{formatDate(order.orderDate)}
		</div>
	</div>

	<div class="space-y-4 p-6">
		<!-- Essential Product Information (Always Visible) -->
		<div class="flex flex-col gap-4 sm:flex-row">
			<div
				class="flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100"
			>
				{#if order.product.productPhoto}
					<img
						src={createAssetUrl(order.product.productPhoto)}
						alt={order.product.name}
						class="h-full w-full object-cover"
					/>
				{:else}
					<div class="text-gray-400">
						<svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
							<path
								d="M21 19V5C21 3.9 20.1 3 19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 19 20.1 21 19ZM8.5 13.5L11 16.51L14.5 12L19 18H5L8.5 13.5Z"
							/>
						</svg>
					</div>
				{/if}
			</div>

			<div class="flex-1 space-y-2">
				<h4 class="text-lg font-semibold text-gray-900">{order.product.name}</h4>
				<p class="text-sm text-gray-600">{order.product.brand}</p>

				<!-- Key metrics in compact format -->
				<div class="flex flex-wrap gap-3 text-sm">
					<span class="font-medium text-gray-700"
						>Qty: {order.chargeableQuantity.toLocaleString()}</span
					>
					<span class="font-medium text-green-600"
						>Value: {formatCurrency(order.chargeableQuantity * order.product.rlp)}</span
					>
					<span class="text-gray-500">{order.distInfo.username}</span>
				</div>
			</div>
		</div>

		<!-- Expand/Collapse Button -->
		<button
			class="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 transition-all duration-200 hover:bg-gray-100"
			on:click={toggleExpanded}
		>
			{expanded ? 'Show Less' : 'Show More Details'}
			<svg
				class="h-4 w-4 transition-transform duration-200 {expanded ? 'rotate-180' : ''}"
				fill="currentColor"
				viewBox="0 0 24 24"
			>
				<path d="M7 10L12 15L17 10H7Z" />
			</svg>
		</button>

		<!-- Expandable Content -->
		{#if expanded}
			<div class="space-y-6 border-t border-gray-200 pt-6">
				<!-- Detailed Product Information -->
				<div class="space-y-3">
					<h5 class="text-base font-semibold text-gray-900">Product Details</h5>
					<div class="space-y-2 rounded-lg bg-gray-50 p-4">
						<p class="text-sm text-gray-600">Sub-brand: {order.product.subBrand}</p>
						<div class="inline-block rounded bg-gray-100 px-2 py-1 font-mono text-xs text-gray-700">
							SKU: {order.product.sku}
						</div>
						<div class="mt-3 flex gap-4">
							<span class="text-sm font-semibold text-red-600"
								>MRP: {formatCurrency(order.product.mrp)}</span
							>
							<span class="text-sm font-semibold text-green-600"
								>RLP: {formatCurrency(order.product.rlp)}</span
							>
						</div>
					</div>
				</div>

				<!-- Order Attributes -->
				{#if order.attributeTotals}
					<div class="space-y-3">
						<h5 class="text-base font-semibold text-gray-900">Order Attributes</h5>
						<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
							{#each Object.entries(order.attributeTotals) as [key, value]}
								<div class="flex items-center justify-between rounded-lg bg-gray-50 p-3">
									<span class="text-sm font-medium text-gray-600">{key}</span>
									<span class="text-sm font-semibold text-gray-900"
										>{typeof value === 'number' ? value.toLocaleString() : value}</span
									>
								</div>
							{/each}
						</div>
					</div>
				{/if}

				<!-- Distribution Info -->
				<div class="space-y-3">
					<h5 class="text-base font-semibold text-gray-900">Distributor Information</h5>
					<div class="space-y-2 rounded-lg bg-gray-50 p-4">
						<div class="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
							<span class="min-w-0 text-sm font-medium text-gray-600 sm:min-w-[60px]">Name:</span>
							<span class="text-sm text-gray-900">{order.distInfo.username}</span>
						</div>
						<div class="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
							<span class="min-w-0 text-sm font-medium text-gray-600 sm:min-w-[60px]">Email:</span>
							<span class="text-sm break-all text-gray-900">{order.distInfo.email}</span>
						</div>
						<div class="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
							<span class="min-w-0 text-sm font-medium text-gray-600 sm:min-w-[60px]">Role:</span>
							<span
								class="inline-block rounded bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800"
							>
								{order.distInfo.role}
							</span>
						</div>
					</div>
				</div>

				<!-- User Path -->
				{#if order.userPath && order.userPath.length > 0}
					<div class="space-y-3">
						<h5 class="text-base font-semibold text-gray-900">Hierarchy Path</h5>
						<div class="flex flex-col flex-wrap items-start gap-3 lg:flex-row lg:items-center">
							{#each order.userPath as user, index}
								<div class="flex flex-col items-start gap-2 lg:flex-row lg:items-center">
									<div class="flex min-w-0 items-center gap-3 rounded-lg bg-gray-50 p-3">
										<div
											class="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-blue-700 text-sm font-semibold text-white"
										>
											{user.username.charAt(0).toUpperCase()}
										</div>
										<div class="min-w-0 flex-1">
											<div class="truncate text-xs font-medium text-gray-900">{user.username}</div>
											<div class="text-xs text-gray-500">{user.role}</div>
										</div>
									</div>
									{#if index < order.userPath.length - 1}
										<div
											class="rotate-90 self-center text-lg font-bold text-gray-400 lg:rotate-0 lg:self-auto"
										>
											→
										</div>
									{/if}
								</div>
							{/each}
						</div>
					</div>
				{/if}
			</div>
		{/if}
	</div>

	<!-- Action Buttons -->
	<div
		class="flex flex-col gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4 sm:flex-row sm:justify-end"
	>
		<button
			class="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-gray-400 hover:bg-gray-50 hover:text-gray-900 hover:shadow-md"
			on:click={handleUpdate}
		>
			<svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
				<path
					d="M3 17.25V21H6.75L17.81 9.94L14.06 6.19L3 17.25ZM20.71 7.04C21.1 6.65 21.1 6.02 20.71 5.63L18.37 3.29C17.98 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87L20.71 7.04Z"
				/>
			</svg>
			Update
		</button>

		<button
			class="flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-100 hover:shadow-md"
			on:click={handleDelete}
		>
			<svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
				<path
					d="M6 19C6 20.1 6.9 21 8 21H16C17.1 21 18 20.1 18 19V7H6V19ZM19 4H15.5L14.5 3H9.5L8.5 4H5V6H19V4Z"
				/>
			</svg>
			Delete
		</button>
	</div>
</div>
