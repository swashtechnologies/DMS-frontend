<script>
	import { onMount, createEventDispatcher } from 'svelte';
	import {
		ChevronDown,
		ChevronRight,
		CheckCircle,
		XCircle,
		ShoppingBag,
		Calendar,
		Truck,
		DollarSign,
		UserCircle,
		Store,
		AlertCircle,
		Package,
		Tag,
		Gift,
		Percent,
		Award,
		Zap
	} from 'lucide-svelte';

	// Props
	export let order = {
		_id: '',
		outletId: { name: '' },
		distributorId: { username: '' },
		stlId: { username: '' },
		status: '',
		orderDate: new Date(),
		expectedDate: new Date(),
		totalAmount: 0,
		vatAmount: 0,
		orderItems: []
	};

	// Reactive state
	let expanded = false;
	let expandedItems = {};
	let invoiceQuantities = {};
	let loading = false;
	let error = null;
	let activeTab = 'items'; // For tabs: 'items', 'campaigns', 'details'

	// Initialize the invoice quantities
	onMount(() => {
		if (order && order.orderItems) {
			order.orderItems.forEach((item) => {
				const remainingQuantity = item.chargeableQuantity - (item.invoicedQuantity || 0);
				invoiceQuantities[item.productId] = remainingQuantity > 0 ? remainingQuantity : 0;
			});
		}
	});

	const dispatch = createEventDispatcher();

	// Format date to a readable string
	function formatDate(dateString) {
		if (!dateString) return 'N/A';
		try {
			const date = new Date(dateString);
			if (isNaN(date.getTime())) return 'Invalid Date';
			return date.toLocaleDateString('en-US', {
				year: 'numeric',
				month: 'short',
				day: 'numeric'
			});
		} catch (e) {
			return 'Invalid Date';
		}
	}

	// Format currency
	function formatCurrency(amount) {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'NRS',
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		}).format(amount || 0);
	}

	// Toggle expanded state
	function toggleExpand() {
		expanded = !expanded;
	}

	// Toggle expanded state for a specific item
	function toggleExpandItem(productId) {
		expandedItems[productId] = !expandedItems[productId];
		expandedItems = { ...expandedItems };
	}

	// Set active tab
	function setActiveTab(tab) {
		activeTab = tab;
	}

	async function invoiceItem(productId, quantity) {
		if (!quantity || quantity <= 0) {
			error = 'Please enter a valid quantity to invoice';
			return;
		}

		const item = order.orderItems.find((item) => item.productId === productId);
		if (!item) {
			error = 'Item not found';
			return;
		}

		// Use chargeableQuantity if available, otherwise fall back to quantity
		const chargeableQty =
			item.chargeableQuantity !== undefined ? item.chargeableQuantity : item.quantity;
		const remainingQuantity = chargeableQty - (item.invoicedQuantity || 0);

		if (quantity > remainingQuantity) {
			error = `Cannot invoice more than remaining chargeable quantity (${remainingQuantity})`;
			return;
		}

		loading = true;
		error = null;

		try {
			// Consistent event structure with items array
			dispatch('invoice', {
				orderId: order._id,
				items: [
					{
						productId,
						quantity,
						price: item.price
					}
				]
			});

			order.orderItems = order.orderItems.map((item) => {
				if (item.productId === productId) {
					const newInvoicedQuantity = (item.invoicedQuantity || 0) + quantity;
					// Check if fully invoiced against chargeable quantity
					const itemChargeableQty =
						item.chargeableQuantity !== undefined ? item.chargeableQuantity : item.quantity;
					return {
						...item,
						invoicedQuantity: newInvoicedQuantity,
						isInvoiced: newInvoicedQuantity >= itemChargeableQty
					};
				}
				return item;
			});

			invoiceQuantities[productId] = 0;
		} catch (err) {
			error = err.message || 'Failed to invoice item';
		} finally {
			loading = false;
		}
	}

	// Invoice all items in the order
	async function invoiceAll() {
		loading = true;
		error = null;

		try {
			const itemsToInvoice = order.orderItems
				.filter((item) => {
					const chargeableQty =
						item.chargeableQuantity !== undefined ? item.chargeableQuantity : item.quantity;
					return (item.invoicedQuantity || 0) < chargeableQty;
				})
				.map((item) => {
					const chargeableQty =
						item.chargeableQuantity !== undefined ? item.chargeableQuantity : item.quantity;
					return {
						productId: item.productId,
						quantity: chargeableQty - (item.invoicedQuantity || 0),
						price: item.price
					};
				});

			if (itemsToInvoice.length === 0) {
				error = 'All items are already fully invoiced';
				loading = false;
				return;
			}

			dispatch('invoice', {
				orderId: order._id,
				items: itemsToInvoice
			});

			order.orderItems = order.orderItems.map((item) => {
				const chargeableQty =
					item.chargeableQuantity !== undefined ? item.chargeableQuantity : item.quantity;
				return {
					...item,
					invoicedQuantity: chargeableQty,
					isInvoiced: true
				};
			});
		} catch (err) {
			error = err.message || 'Failed to invoice all items';
		} finally {
			loading = false;
		}
	}

	// Reject the order
	async function rejectOrder() {
		if (confirm('Are you sure you want to reject this order?')) {
			loading = true;
			error = null;

			try {
				dispatch('reject', { orderId: order._id });
			} catch (err) {
				error = err.message || 'Failed to reject order';
			} finally {
				loading = false;
			}
		}
	}

	// Calculate total invoiced amount
	$: totalInvoicedAmount = order.orderItems.reduce((sum, item) => {
		return sum + item.price * (item.invoicedQuantity || 0);
	}, 0);

	// Calculate total remaining amount to be invoiced
	$: totalRemainingAmount = order.orderItems.reduce((sum, item) => {
		const chargeableQty =
			item.chargeableQuantity !== undefined ? item.chargeableQuantity : item.quantity;
		const remaining = chargeableQty - (item.invoicedQuantity || 0);
		return sum + item.price * remaining;
	}, 0);

	// Determine if order is fully invoiced
	$: isFullyInvoiced = order.orderItems.every((item) => {
		const chargeableQty =
			item.chargeableQuantity !== undefined ? item.chargeableQuantity : item.quantity;
		return item.isInvoiced || (item.invoicedQuantity || 0) >= chargeableQty;
	});

	// Get status color class
	$: statusColorClass = getStatusColorClass(order.status);

	function getStatusColorClass(status) {
		switch (status) {
			case 'PENDING':
				return 'bg-blue-100 text-blue-800';
			case 'REJECTED':
				return 'bg-red-100 text-red-800';
			case 'SHIPPED':
				return 'bg-purple-100 text-purple-800';
			case 'DELIVERED':
				return 'bg-green-100 text-green-800';
			case 'CANCELLED':
				return 'bg-gray-100 text-gray-800';
			case 'PARTIALLY_INVOICED':
				return 'bg-amber-100 text-amber-800';
			case 'INVOICED':
				return 'bg-emerald-100 text-emerald-800';
			default:
				return 'bg-blue-100 text-blue-800';
		}
	}

	// Format promotion type for display
	function formatPromotionType(type) {
		if (!type) return 'Unknown';
		return type
			.replace(/_/g, ' ')
			.toLowerCase()
			.replace(/\b\w/g, (char) => char.toUpperCase());
	}

	// Get promotion icon based on type
	function getPromotionIcon(type) {
		switch (type) {
			case 'DISCOUNT':
				return Percent;
			case 'QUANTITY':
			case 'BUY_X_GET_Y':
				return Gift;
			case 'BOGO':
				return Zap;
			default:
				return Tag;
		}
	}

	// Invoice an entire item in one go
	function invoiceEntireItem(item) {
		const chargeableQty =
			item.chargeableQuantity !== undefined ? item.chargeableQuantity : item.quantity;
		const remainingQuantity = chargeableQty - (item.invoicedQuantity || 0);
		if (remainingQuantity > 0) {
			invoiceItem(item.productId, remainingQuantity);
		}
	}

	// Helper function to determine if an item has any promotions
	function hasPromotions(item) {
		return (
			(item.campaignSnapshots && item.campaignSnapshots.length > 0) ||
			(item.companySchemeSnapshots && item.companySchemeSnapshots.length > 0) ||
			item.isCampaignApplied ||
			item.isSchemeApplied ||
			(item.manualFreeQuantity && item.manualFreeQuantity > 0)
		);
	}

	// Display function for free item calculation
	function displayFreeItems(item) {
		if (item.manualFreeQuantity > 0) {
			return `+${item.manualFreeQuantity} manual free`;
		}

		const freeItems =
			(item.updatedQuantity || item.quantity) - (item.chargeableQuantity || item.quantity);
		if (freeItems > 0) {
			return `+${freeItems} promotional free`;
		}

		return '';
	}
</script>

<div
	class="mb-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg transition-all duration-300 hover:shadow-xl"
>
	<!-- Order Header - Always visible -->
	<div
		class="flex cursor-pointer items-center justify-between border-b border-gray-100 bg-gradient-to-r from-indigo-500/10 via-blue-500/5 to-purple-500/10 p-5"
		on:click={toggleExpand}
	>
		<div class="flex items-center space-x-4">
			<div
				class="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md"
			>
				<ShoppingBag size={20} class="text-white" />
			</div>
			<div>
				<h3 class="font-medium text-gray-800">
					Order <span class="font-semibold text-blue-700"
						>#{order._id ? order._id.substring(0, 8) : 'N/A'}</span
					>
				</h3>
				<div class="mt-1 flex items-center gap-2">
					<span
						class="inline-block text-xs {statusColorClass} rounded-full px-2.5 py-1 font-medium shadow-sm"
					>
						{order.status || 'UNKNOWN'}
					</span>
					{#if order.isCampaignApplied}
						<span
							class="inline-block rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-800 shadow-sm"
						>
							<Award size={12} class="mr-1 inline" />
							Campaign Applied
						</span>
					{/if}
				</div>
			</div>
		</div>

		<div class="flex items-center space-x-8">
			<div class="hidden items-center text-sm text-gray-600 md:flex">
				<Calendar size={16} class="mr-1.5 text-blue-600" />
				{formatDate(order.orderDate)}
			</div>

			<div class="text-sm font-semibold text-gray-800">
				<DollarSign size={16} class="mr-1 inline text-blue-600" />
				{formatCurrency(order.totalAmount)}
				{#if order.vatAmount}
					<span class="block text-xs text-gray-500">(VAT: {formatCurrency(order.vatAmount)})</span>
				{/if}
			</div>

			<div
				class="flex h-9 w-9 items-center justify-center rounded-full bg-white text-blue-600 shadow-md transition-transform duration-200 hover:bg-blue-50"
			>
				{#if expanded}
					<ChevronDown size={18} />
				{:else}
					<ChevronRight size={18} />
				{/if}
			</div>
		</div>
	</div>

	<!-- Expanded Order Details -->
	{#if expanded}
		<div class="bg-white transition-all duration-300">
			<!-- Top Details Section -->
			<div class="border-b border-gray-100 p-5">
				<div
					class="mb-6 grid grid-cols-1 gap-5 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 p-4 shadow-sm md:grid-cols-4"
				>
					<div class="rounded-lg border border-gray-100 bg-white p-3 shadow-md">
						<div class="mb-2 flex items-center font-medium text-blue-600">
							<Store size={16} class="mr-1.5" />
							Outlet
						</div>
						<div class="font-medium text-gray-700">{order.outletName || 'Unknown Outlet'}</div>
					</div>

					<div class="rounded-lg border border-gray-100 bg-white p-3 shadow-md">
						<div class="mb-2 flex items-center font-medium text-blue-600">
							<UserCircle size={16} class="mr-1.5" />
							Distributor
						</div>
						<div class="font-medium text-gray-700">
							{order.distributorName || 'Unknown Distributor'}
						</div>
					</div>

					<div class="rounded-lg border border-gray-100 bg-white p-3 shadow-md">
						<div class="mb-2 flex items-center font-medium text-blue-600">
							<UserCircle size={16} class="mr-1.5" />
							STL
						</div>
						<div class="font-medium text-gray-700">{order.stlName || 'Unknown STL'}</div>
					</div>

					<div class="rounded-lg border border-gray-100 bg-white p-3 shadow-md">
						<div class="mb-2 flex items-center font-medium text-blue-600">
							<Truck size={16} class="mr-1.5" />
							Expected Delivery
						</div>
						<div class="font-medium text-gray-700">{formatDate(order.expectedDate)}</div>
					</div>
				</div>

				{#if error}
					<div
						class="mb-5 flex items-center rounded-lg border-l-4 border-red-500 bg-red-50 px-4 py-3 text-red-800"
					>
						<AlertCircle size={18} class="mr-2" />
						{error}
					</div>
				{/if}

				<!-- Order Action Buttons -->
				<div class="mb-6 flex flex-wrap gap-3">
					{#if order.status !== 'REJECTED' && order.status !== 'CANCELLED' && order.status !== 'INVOICED'}
						<button
							on:click={invoiceAll}
							disabled={loading || isFullyInvoiced}
							class="flex items-center rounded-lg bg-gradient-to-r from-blue-600 to-indigo-700 px-5 py-2.5 text-sm font-medium text-white shadow-md transition-all duration-200 hover:from-blue-700 hover:to-indigo-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
						>
							<CheckCircle size={16} class="mr-2" />
							Invoice All Items
						</button>

						<button
							on:click={rejectOrder}
							disabled={loading}
							class="flex items-center rounded-lg bg-gradient-to-r from-red-500 to-red-600 px-5 py-2.5 text-sm font-medium text-white shadow-md transition-all duration-200 hover:from-red-600 hover:to-red-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
						>
							<XCircle size={16} class="mr-2" />
							Reject Order
						</button>
					{/if}
				</div>
			</div>

			<!-- Tabs Navigation -->
			<div class="border-b border-gray-200 px-5 pt-2">
				<nav class="flex space-x-4" aria-label="Tabs">
					<button
						class={`border-b-2 px-1 py-3 text-sm font-medium ${activeTab === 'items' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
						on:click={() => setActiveTab('items')}
					>
						<Package size={15} class="mr-1 inline" />
						Order Items
					</button>

					<button
						class={`border-b-2 px-1 py-3 text-sm font-medium ${activeTab === 'details' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
						on:click={() => setActiveTab('details')}
					>
						<AlertCircle size={15} class="mr-1 inline" />
						Details
					</button>
				</nav>
			</div>

			<!-- Tab Content -->
			<div class="p-5">
				{#if activeTab === 'items'}
					<!-- Order Items List -->
					<div class="overflow-hidden rounded-xl border border-gray-200 shadow-md">
						<div
							class="flex justify-between border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 font-medium text-gray-800"
						>
							<div class="flex items-center">
								<Package size={16} class="mr-2 text-blue-600" />
								Order Items
							</div>
							<div class="text-sm">
								<span class="font-medium text-blue-600"
									>Invoiced: {formatCurrency(totalInvoicedAmount)}</span
								>
								{#if totalRemainingAmount > 0}
									<span class="mx-2 text-gray-300">|</span>
									<span class="font-medium text-amber-600"
										>Remaining: {formatCurrency(totalRemainingAmount)}</span
									>
								{/if}
							</div>
						</div>

						{#if order.orderItems && order.orderItems.length > 0}
							{#each order.orderItems as item (item.productId)}
								<div class="border-b border-gray-100 last:border-b-0">
									<!-- Item Summary Row -->
									<div
										class="flex cursor-pointer items-center justify-between p-4 transition-colors duration-150 hover:bg-blue-50/50"
										on:click={() => toggleExpandItem(item.productId)}
									>
										<div class="flex items-center space-x-3">
											<div
												class="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 text-white shadow-sm"
											>
												{#if expandedItems[item.productId]}
													<ChevronDown size={16} />
												{:else}
													<ChevronRight size={16} />
												{/if}
											</div>
											<div>
												<div class="font-medium text-gray-800">
													{item.product?.name || 'Unknown Product'}
												</div>
												<div class="text-xs text-gray-500">
													SKU: {item.product?.sku || 'N/A'}
												</div>

												{#if hasPromotions(item)}
													<div class="mt-1 flex items-center gap-1">
														{#if item.isCampaignApplied}
															<span
																class="inline-flex items-center rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700"
															>
																<Award size={10} class="mr-1" />
																Campaign
															</span>
														{/if}
														{#if item.isSchemeApplied}
															<span
																class="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700"
															>
																<Percent size={10} class="mr-1" />
																Scheme
															</span>
														{/if}
														{#if item.manualFreeQuantity > 0}
															<span
																class="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700"
															>
																<Gift size={10} class="mr-1" />
																Manual Free
															</span>
														{/if}
													</div>
												{/if}
											</div>
										</div>

										<div class="flex items-center space-x-6">
											<div class="text-sm">
												<span class="font-medium text-blue-700">
													{item.invoicedQuantity || 0}
												</span>
												<span class="text-gray-500">
													/ {item.chargeableQuantity !== undefined
														? item.chargeableQuantity
														: item.quantity} chargeable</span
												>
												<span class="block text-xs text-gray-500">{displayFreeItems(item)}</span>
											</div>

											<div class="flex flex-col items-end">
												<div class="text-sm font-medium text-gray-800">
													{formatCurrency(
														(item.price || 0) * (item.chargeableQuantity || item.quantity) * 1.13
													)}
												</div>
												<!-- 

												{#if item.price !== item.product?.price}
													<div class="text-xs text-gray-500 line-through">
														{formatCurrency(item.product?.price)}
													</div>
												{/if}
												-->
												
											</div>

											{#if item.isInvoiced || (item.invoicedQuantity || 0) >= (item.quantity || 0)}
												<span
													class="rounded-full bg-gradient-to-r from-green-500 to-emerald-600 px-3 py-1 text-xs font-medium text-white shadow-sm"
												>
													✓ Invoiced
												</span>
											{/if}
										</div>
									</div>

									<!-- Expanded Item Details -->
									{#if expandedItems[item.productId]}
										<div class="border-t border-gray-100 bg-gray-50 p-4">
											<div class="mb-4 grid grid-cols-1 gap-4 md:grid-cols-4">
												<div class="rounded-lg border border-gray-100 bg-white p-3 shadow-md">
													<div class="mb-1 text-xs font-medium text-gray-500">Batch</div>
													<div class="font-medium text-gray-800">{item.batch || 'N/A'}</div>
												</div>

												<div class="rounded-lg border border-gray-100 bg-white p-3 shadow-md">
													<div class="mb-1 text-xs font-medium text-gray-500">Expiry Date</div>
													<div class="font-medium text-gray-800">{formatDate(item.expiryDate)}</div>
												</div>

												<div class="rounded-lg border border-gray-100 bg-white p-3 shadow-md">
													<div class="mb-1 text-xs font-medium text-gray-500">Unit Price</div>
													<div class="font-medium text-gray-800">{formatCurrency(item.price)}</div>
												</div>

												<div class="rounded-lg border border-gray-100 bg-white p-3 shadow-md">
													<div class="mb-1 text-xs font-medium text-gray-500">Chargeable Units</div>
													<div class="font-medium text-gray-800">
														{item.chargeableQuantity || item.quantity}
													</div>
												</div>
											</div>

											{#if item.campaignSnapshots && item.campaignSnapshots.length > 0}
												<div class="mt-3 mb-4">
													<h4 class="mb-2 text-sm font-medium text-gray-700">Applied Campaigns</h4>
													<div class="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
														{#each item.campaignSnapshots as campaign}
															<div
																class="rounded-lg border border-purple-100 bg-purple-50 p-3 shadow-sm"
															>
																<div class="mb-1 flex items-center">
																	<svelte:component
																		this={getPromotionIcon(campaign.type)}
																		size={14}
																		class="mr-1 text-purple-600"
																	/>
																	<span class="text-sm font-medium text-purple-700"
																		>{campaign.name}</span
																	>
																</div>
																<div class="text-xs text-gray-600">
																	{campaign.description || formatPromotionType(campaign.type)}
																</div>
																{#if campaign.startDate && campaign.endDate}
																	<div class="mt-1 text-xs text-gray-500">
																		{formatDate(campaign.startDate)} - {formatDate(
																			campaign.endDate
																		)}
																	</div>
																{/if}
															</div>
														{/each}
													</div>
												</div>
											{/if}

											{#if item.companySchemeSnapshots && item.companySchemeSnapshots.length > 0}
												<div class="mt-3 mb-4">
													<h4 class="mb-2 text-sm font-medium text-gray-700">Applied Schemes</h4>
													<div class="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
														{#each item.companySchemeSnapshots as scheme}
															<div
																class="rounded-lg border border-blue-100 bg-blue-50 p-3 shadow-sm"
															>
																<div class="mb-1 flex items-center">
																	<svelte:component
																		this={getPromotionIcon(scheme.type)}
																		size={14}
																		class="mr-1 text-blue-600"
																	/>
																	<span class="text-sm font-medium text-blue-700"
																		>{scheme.name}</span
																	>
																</div>
																<div class="text-xs text-gray-600">
																	{scheme.description || formatPromotionType(scheme.type)}
																</div>
															</div>
														{/each}
													</div>
												</div>
											{/if}

											{#if !item.isInvoiced && (item.invoicedQuantity || 0) < (item.chargeableQuantity !== undefined ? item.chargeableQuantity : item.quantity) && order.status !== 'REJECTED' && order.status !== 'CANCELLED'}
												<div
													class="mt-5 flex flex-wrap items-center gap-3 border-t border-gray-200 pt-4"
												>
													<div class="flex items-center">
														<input
															type="number"
															bind:value={invoiceQuantities[item.productId]}
															min="1"
															max={(item.chargeableQuantity !== undefined
																? item.chargeableQuantity
																: item.quantity) - (item.invoicedQuantity || 0)}
															class="w-20 rounded-lg border border-gray-300 p-2 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
														/>
														<button
															on:click={() =>
																invoiceItem(item.productId, invoiceQuantities[item.productId])}
															disabled={loading ||
																!invoiceQuantities[item.productId] ||
																invoiceQuantities[item.productId] <= 0}
															class="ml-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-700 px-4 py-2 text-sm font-medium text-white shadow-md transition-colors hover:from-blue-700 hover:to-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
														>
															Invoice Partial
														</button>
													</div>

													<button
														on:click={() => invoiceEntireItem(item)}
														disabled={loading ||
															(item.invoicedQuantity || 0) >=
																(item.chargeableQuantity !== undefined
																	? item.chargeableQuantity
																	: item.quantity)}
														class="rounded-lg bg-gradient-to-r from-blue-600 to-indigo-700 px-4 py-2 text-sm font-medium text-white shadow-md transition-colors hover:from-blue-700 hover:to-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
													>
														Invoice Remaining ({(item.chargeableQuantity !== undefined
															? item.chargeableQuantity
															: item.quantity) - (item.invoicedQuantity || 0)})
													</button>
												</div>
											{/if}
										</div>
									{/if}
								</div>
							{/each}
						{:else}
							<div class="p-6 text-center text-gray-500">No items in this order</div>
						{/if}
					</div>
				{:else if activeTab === 'details'}
					<!-- Order Details -->
					<div class="overflow-hidden rounded-xl border border-gray-200 shadow-md">
						<div
							class="border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 font-medium text-gray-800"
						>
							<div class="flex items-center">
								<AlertCircle size={16} class="mr-2 text-blue-600" />
								Order Details
							</div>
						</div>

						<div class="p-5">
							<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
								<!-- Basic Order Information -->
								<div class="rounded-lg border border-gray-100 bg-white p-4 shadow-md">
									<h3 class="text-md mb-3 font-medium text-gray-800">Order Information</h3>
									<table class="w-full border-collapse">
										<tbody>
											<tr class="border-b border-gray-100">
												<td class="py-2 pr-4 text-sm font-medium text-gray-500">Order ID</td>
												<td class="py-2 text-sm text-gray-800">{order._id}</td>
											</tr>
											<tr class="border-b border-gray-100">
												<td class="py-2 pr-4 text-sm font-medium text-gray-500">Status</td>
												<td class="py-2 text-sm">
													<span
														class="inline-block text-xs {statusColorClass} rounded-full px-2.5 py-1 font-medium shadow-sm"
													>
														{order.status || 'UNKNOWN'}
													</span>
												</td>
											</tr>
											<tr class="border-b border-gray-100">
												<td class="py-2 pr-4 text-sm font-medium text-gray-500">Order Date</td>
												<td class="py-2 text-sm text-gray-800">{formatDate(order.orderDate)}</td>
											</tr>
											<tr class="border-b border-gray-100">
												<td class="py-2 pr-4 text-sm font-medium text-gray-500"
													>Expected Delivery</td
												>
												<td class="py-2 text-sm text-gray-800">{formatDate(order.expectedDate)}</td>
											</tr>
											<tr class="border-b border-gray-100">
												<td class="py-2 pr-4 text-sm font-medium text-gray-500">Total Amount</td>
												<td class="py-2 text-sm text-gray-800"
													>{formatCurrency(order.totalAmount)}</td
												>
											</tr>
											<tr>
												<td class="py-2 pr-4 text-sm font-medium text-gray-500">VAT Amount</td>
												<td class="py-2 text-sm text-gray-800"
													>{formatCurrency(order.vatAmount || 0)}</td
												>
											</tr>
										</tbody>
									</table>
								</div>

								<!-- Route Information -->
								{#if order.routePath && order.routePath.length > 0}
									<div class="rounded-lg border border-gray-100 bg-white p-4 shadow-md">
										<h3 class="text-md mb-3 font-medium text-gray-800">Route Information</h3>
										<div class="mb-3">
											<span class="text-sm font-medium text-gray-500">Route Name:</span>
											<span class="ml-2 text-sm text-gray-800"
												>{order.routeName || 'Unknown Route'}</span
											>
										</div>

										<div class="space-y-2">
											<div class="text-sm font-medium text-gray-500">Route Path:</div>
											<div class="flex flex-wrap items-center">
												{#each order.routePath as path, i}
													<div class="flex items-center">
														<span
															class="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800"
														>
															{path.name}
															<span class="text-xs text-blue-600">({path.level})</span>
														</span>
														{#if i < order.routePath.length - 1}
															<span class="mx-1 text-gray-400">→</span>
														{/if}
													</div>
												{/each}
											</div>
										</div>
									</div>
								{/if}

								<!-- STL Path -->
								{#if order.stlPath && order.stlPath.length > 0}
									<div class="rounded-lg border border-gray-100 bg-white p-4 shadow-md">
										<h3 class="text-md mb-3 font-medium text-gray-800">STL Hierarchy</h3>
										<div class="mb-3">
											<span class="text-sm font-medium text-gray-500">STL Name:</span>
											<span class="ml-2 text-sm text-gray-800"
												>{order.stlName || 'Unknown STL'}</span
											>
										</div>

										<div class="space-y-1">
											{#each order.stlPath as path}
												<div class="flex items-center justify-between rounded-lg bg-gray-50 p-2">
													<span class="text-sm font-medium text-gray-700">{path.role}</span>
													<span class="text-sm text-gray-600">{path.username}</span>
												</div>
											{/each}
										</div>
									</div>
								{/if}
							</div>
						</div>
					</div>
				{/if}
			</div>
		</div>
	{/if}
</div>
