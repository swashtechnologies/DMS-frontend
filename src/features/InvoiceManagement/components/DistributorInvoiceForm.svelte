<script>
	import { onMount, beforeUpdate } from 'svelte';
	import { writable } from 'svelte/store';
	import { createEventDispatcher } from 'svelte';
	import { format } from 'date-fns';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import {
		tenants,
		suppliers,
		products,
		distributors,
		handleCreateDistributorInvoice
	} from '../viewmodels/DistributorInvoiceManagerViewModel';
	import { isOperationOngoing } from '../viewmodels/DistributorInvoiceManagerViewModel';
	import {
		handleTenantChange,
		fetchSuppliersForDistributorInvoice,
		fetchDistributorsForDistributorInvoice,
		fetchProductsForDistributorInvoice,
		fetchTenantsForDistributorInvoice
	} from '../viewmodels/DistributorInvoiceManagerViewModel';
	import {
		calculateItemTotal,
		calculateSubtotal,
		calculateDiscount,
		calculateTotal,
		calculateVAT,
		calculateTaxableAmount
	} from '../viewmodels/DistributorInvoiceManagerViewModel';

	// Import Lucide icons
	import {
		Plus,
		Trash2,
		Loader2,
		CheckCircle2,
		XCircle,
		Clock,
		Ban,
		DollarSign,
		CalendarDays,
		Receipt,
		Building,
		Users,
		User,
		FileText,
		Save,
		X as XIcon
	} from 'lucide-svelte';

	// Props
	export let editMode = false;
	export let invoice = null; // For edit mode, pass the existing invoice
	let vatRate = 13;
	const dispatch = createEventDispatcher();

	const initialValues = {
		tenantId: invoice?.tenantId || $userStore.tenantId,
		distributorId: invoice?.distributorId || ($userStore.role === 'DIST' ? $userStore._id : ''),
		supplierId: invoice?.supplierId || '',
		invoiceNumber: invoice?.invoiceNumber || '',
		invoicedDate: invoice?.invoicedDate
			? format(new Date(invoice.invoicedDate), 'yyyy-MM-dd')
			: format(new Date(), 'yyyy-MM-dd'),
		invoicedItems: invoice?.invoicedItems || [
			{
				productId: '',
				productSnapshot: { name: '', sku: '', price: 0 },
				batch: '',
				expiryDate: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'), // Default 30 days in future
				price: 0,
				quantity: 1
			}
		],
		status: invoice?.status || 'PENDING',
		discountType: invoice?.discountType || 'FIXED',
		discountValue: invoice?.discountValue || 0,

		rejectedReason: invoice?.rejectedReason || '',
		totalAmount: invoice?.totalAmount || 0,
		discountValue: invoice?.discountValue || 0,
		paymentStatus: invoice?.paymentStatus || 'PENDING',
		paidAmount: invoice?.paidAmount || 0,
		notes: invoice?.notes || ''
	};

	const formData = writable(initialValues);
	let filteredDistributors = writable([]);

	// Function to handle product selection change
	function handleProductChange(index, productId) {
		// Get the selected product details
		const selectedProduct = $products.find((product) => product._id === productId);

		if (selectedProduct) {
			// Update the product snapshot and price in the form data
			formData.update((data) => {
				data.invoicedItems[index].productSnapshot = {
					name: selectedProduct.name,
					sku: selectedProduct.sku,
					price: selectedProduct.mrp
				};
				data.invoicedItems[index].price = selectedProduct.mrp;
				return data;
			});
		}
	}

	// Function to add a new invoice item
	function addInvoiceItem() {
		formData.update((data) => {
			data.invoicedItems = [
				...data.invoicedItems,
				{
					productId: '',
					productSnapshot: { name: '', sku: '', price: 0 },
					batch: '',
					mfgDate: format(new Date(), 'yyyy-MM-dd'),
					expiryDate: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
					price: 0,
					quantity: 1
				}
			];
			return data;
		});
	}

	// Function to remove an invoice item
	function removeInvoiceItem(index) {
		formData.update((data) => {
			data.invoicedItems = data.invoicedItems.filter((_, i) => i !== index);
			return data;
		});
	}

	async function handleSubmit(event) {
		event.preventDefault();

		// Set the total amount before submitting
		formData.update((data) => {
			data.totalAmount = calculateSubtotal(data);
			return data;
		});

		try {
			if (!editMode) {
				handleCreateDistributorInvoice($formData);
			}
			// Navigate or show success message
		} catch (error) {
			// Handle error
		}
	}

	onMount(() => {
		// Set default values
		if (!$formData.discountType) {
			$formData.discountType = 'fixed';
			$formData.discountValue = 0;
		}

		if (editMode === true && invoice) {
			formData.set(invoice);
		}
	});

	$: {
		if ($userStore.role === 'ADMIN' && $formData.tenantId) {
			handleTenantChange({ target: { value: $formData.tenantId } });
		}
	}

	$: {
		if ($formData.tenantId) {
			fetchSuppliersForDistributorInvoice({ tenantId: $formData.tenantId });
			fetchDistributorsForDistributorInvoice($formData.tenantId);
			fetchProductsForDistributorInvoice($formData.tenantId);
		}
	}

	// Helper function to get status icon and color
	function getStatusConfig(status) {
		switch (status) {
			case 'PENDING':
				return {
					icon: Clock,
					bgColor: 'bg-amber-100',
					textColor: 'text-amber-800',
					borderColor: 'border-amber-200'
				};
			case 'APPROVED':
				return {
					icon: CheckCircle2,
					bgColor: 'bg-emerald-100',
					textColor: 'text-emerald-800',
					borderColor: 'border-emerald-200'
				};
			case 'REJECTED':
				return {
					icon: XCircle,
					bgColor: 'bg-rose-100',
					textColor: 'text-rose-800',
					borderColor: 'border-rose-200'
				};
			case 'PAID':
				return {
					icon: DollarSign,
					bgColor: 'bg-emerald-100',
					textColor: 'text-emerald-800',
					borderColor: 'border-emerald-200'
				};
			case 'PARTIAL':
				return {
					icon: DollarSign,
					bgColor: 'bg-blue-100',
					textColor: 'text-blue-800',
					borderColor: 'border-blue-200'
				};
			default:
				return {
					icon: Ban,
					bgColor: 'bg-gray-100',
					textColor: 'text-gray-800',
					borderColor: 'border-gray-200'
				};
		}
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-100 py-8">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<div class="overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-gray-200">
			<div
				class="flex items-center justify-between bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 px-6 py-5"
			>
				<div class="flex items-center space-x-3">
					<Receipt size={26} class="text-blue-100" />
					<h2 class="text-2xl font-bold text-white">
						{editMode ? 'Edit' : 'Create'} Distributor Invoice
					</h2>
				</div>
				{#if editMode}
					<div class="flex items-center space-x-2">
						<span class="text-sm font-medium text-blue-100">#{$formData.invoiceNumber}</span>
					</div>
				{/if}
			</div>

			{#if $isOperationOngoing}
				<div class="flex flex-col items-center justify-center py-24">
					<Loader2 size={32} class="mb-4 animate-spin text-blue-600" />
					<span class="text-lg text-gray-700">Processing your request...</span>
				</div>
			{:else}
				<form on:submit={handleSubmit} class="p-4 md:p-6">
					<div class="space-y-6 md:space-y-8">
						<!-- Header Section -->
						<div
							class="rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-5 shadow-sm"
						>
							<div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
								<!-- Show tenant selection only for admin -->
								{#if $userStore.role === 'ADMIN'}
									<div class="space-y-2">
										<label
											for="tenantId"
											class="flex items-center text-sm font-medium text-gray-700"
										>
											<Building size={16} class="mr-1 text-blue-600" />
											Tenant <span class="ml-1 text-red-500">*</span>
										</label>
										<select
											id="tenantId"
											name="tenantId"
											bind:value={$formData.tenantId}
											on:change={handleTenantChange}
											class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
										>
											<option value="">Select Tenant</option>
											{#each $tenants as tenant}
												<option value={tenant._id}>{tenant.name}</option>
											{/each}
										</select>
									</div>
								{/if}

								<div class="space-y-2">
									<label
										for="distributorId"
										class="flex items-center text-sm font-medium text-gray-700"
									>
										<Users size={16} class="mr-1 text-blue-600" />
										Distributor <span class="ml-1 text-red-500">*</span>
									</label>
									<select
										id="distributorId"
										name="distributorId"
										bind:value={$formData.distributorId}
										disabled={!$formData.tenantId}
										class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500 disabled:border-gray-200 disabled:bg-gray-50 disabled:text-gray-400"
									>
										<option value="">Select Distributor</option>
										{#each $distributors as distributor}
											<option value={distributor._id}>{distributor.username}</option>
										{/each}
									</select>
								</div>

								<div class="space-y-2">
									<label
										for="supplierId"
										class="flex items-center text-sm font-medium text-gray-700"
									>
										<User size={16} class="mr-1 text-blue-600" />
										Supplier <span class="ml-1 text-red-500">*</span>
									</label>
									<select
										id="supplierId"
										name="supplierId"
										bind:value={$formData.supplierId}
										class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
									>
										<option value="">Select Supplier</option>
										{#each $suppliers as supplier}
											<option value={supplier._id}>{supplier.name}</option>
										{/each}
									</select>
								</div>

								<div class="space-y-2">
									<label
										for="invoicedDate"
										class="flex items-center text-sm font-medium text-gray-700"
									>
										<CalendarDays size={16} class="mr-1 text-blue-600" />
										Invoice Date <span class="ml-1 text-red-500">*</span>
									</label>
									<input
										type="date"
										id="invoicedDate"
										name="invoicedDate"
										bind:value={$formData.invoicedDate}
										class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div class="space-y-2">
									<label
										for="invoicedNumber"
										class="flex items-center text-sm font-medium text-gray-700"
									>
										<FileText size={16} class="mr-1 text-blue-600" />
										Invoice Number <span class="ml-1 text-red-500">*</span>
									</label>
									<input
										type="text"
										id="invoiceNumber"
										placeholder="Enter Invoice Number"
										name="invoiceNumber"
										bind:value={$formData.invoiceNumber}
										class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
									/>
								</div>
							</div>

							<!-- Read-only fields for edit mode -->
							{#if editMode}
								<div
									class="mt-6 grid grid-cols-1 gap-5 border-t border-blue-200 pt-5 sm:grid-cols-2 lg:grid-cols-3"
								>
									<div class="space-y-2">
										<label for="status" class="flex items-center text-sm font-medium text-gray-700">
											Status
										</label>
										{#if $formData.status}
											{@const statusConfig = getStatusConfig($formData.status)}
											<div class="flex items-center">
												<div
													class={`flex items-center space-x-2 rounded-full px-3 py-1.5 text-sm font-medium ${statusConfig.bgColor} ${statusConfig.textColor}`}
												>
													<svelte:component this={statusConfig.icon} size={14} />
													<span>{$formData.status}</span>
												</div>
											</div>
										{/if}
									</div>

									<div class="space-y-2">
										<label
											for="paymentStatus"
											class="flex items-center text-sm font-medium text-gray-700"
										>
											Payment Status
										</label>
										{#if $formData.paymentStatus}
											{@const paymentStatusConfig = getStatusConfig($formData.paymentStatus)}
											<div class="flex items-center">
												<div
													class={`flex items-center space-x-2 rounded-full px-3 py-1.5 text-sm font-medium ${paymentStatusConfig.bgColor} ${paymentStatusConfig.textColor}`}
												>
													<svelte:component this={paymentStatusConfig.icon} size={14} />
													<span>{$formData.paymentStatus}</span>
												</div>
											</div>
										{/if}
									</div>

									{#if $formData.status === 'REJECTED'}
										<div class="col-span-full space-y-2">
											<label
												for="rejectedReason"
												class="flex items-center text-sm font-medium text-gray-700"
											>
												<XCircle size={16} class="mr-1 text-red-600" />
												Rejection Reason
											</label>
											<div
												class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
											>
												{$formData.rejectedReason}
											</div>
										</div>
									{/if}
								</div>
							{/if}
						</div>

						<!-- Invoiced Items Section -->
						<div class="overflow-hidden rounded-xl border border-blue-100 bg-white shadow-sm">
							<!-- Header Section -->
							<div
								class="flex flex-col justify-between border-b border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 sm:flex-row sm:items-center"
							>
								<h3 class="mb-2 flex items-center text-lg font-medium text-gray-800 sm:mb-0">
									<Receipt size={18} class="mr-2 text-blue-600" />
									Invoice Items <span class="ml-1 text-red-500">*</span>
								</h3>
								<button
									type="button"
									class="inline-flex items-center rounded-lg bg-gradient-to-r from-blue-600 to-indigo-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:from-blue-700 hover:to-indigo-800 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
									on:click={addInvoiceItem}
								>
									<Plus size={16} class="mr-1.5" />
									Add Item
								</button>
							</div>

							<!-- Items List -->
							<div>
								{#if $formData.invoicedItems.length === 0}
									<!-- Empty State -->
									<div class="px-4 py-10 text-center">
										<div class="flex flex-col items-center justify-center text-gray-500">
											<Receipt size={32} class="mb-2 text-blue-300" />
											<p>No items added yet. Click "Add Item" to begin.</p>
										</div>
									</div>
								{:else}
									<!-- Card-based layout with 3-column grid for larger screens -->
									<div class="grid grid-cols-1 gap-4 p-4 md:grid-cols-2 lg:grid-cols-3">
										{#each $formData.invoicedItems as item, index}
											<div
												class="relative overflow-hidden rounded-lg border-2 border-blue-200 bg-white shadow-md transition-all hover:shadow-lg"
											>
												<!-- Item Number Badge -->
												<div
													class="absolute top-0 left-0 rounded-br bg-blue-600 px-2 py-1 text-xs font-bold text-white"
												>
													Item #{index + 1}
												</div>

												<!-- Card Header with Product Selection -->
												<div
													class="flex items-center justify-between border-b border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-4"
												>
													<select
														name={`invoicedItems[${index}].productId`}
														bind:value={item.productId}
														on:change={(e) => handleProductChange(index, e.target.value)}
														class="focus:ring-opacity-50 block w-full rounded-lg border border-blue-200 bg-white px-2 py-2 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-blue-500"
													>
														<option value=""> Select Product </option>
														{#each $products as product}
															<option value={product._id}>{product.name}</option>
														{/each}
													</select>
													<button
														type="button"
														on:click={() => removeInvoiceItem(index)}
														class="ml-2 inline-flex flex-shrink-0 items-center justify-center rounded-full p-2 text-red-600 transition-colors hover:bg-red-100 hover:text-red-800 focus:ring-2 focus:ring-red-500 focus:outline-none"
													>
														<Trash2 size={16} />
													</button>
												</div>

												<!-- Card Body with Item Details -->
												<div class="space-y-4 bg-white p-4">
													<!-- Row 1: Batch and Quantity -->
													<div class="grid grid-cols-2 gap-3">
														<div>
															<label class="mb-1 block text-xs font-medium text-gray-700"
																>Batch</label
															>
															<input
																type="text"
																name={`invoicedItems[${index}].batch`}
																bind:value={item.batch}
																placeholder="Batch #"
																class="focus:ring-opacity-50 block w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-blue-500"
															/>
														</div>
														<div>
															<label class="mb-1 block text-xs font-medium text-gray-700"
																>Quantity</label
															>
															<input
																type="number"
																name={`invoicedItems[${index}].quantity`}
																bind:value={item.quantity}
																min="1"
																placeholder="1"
																class="focus:ring-opacity-50 block w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-blue-500"
															/>
														</div>
													</div>

													<!-- Row 2: Dates -->
													<div class="grid grid-cols-2 gap-3">
														<div>
															<label class="mb-1 block text-xs font-medium text-gray-700"
																>Manufacturing Date</label
															>
															<input
																type="date"
																name={`invoicedItems[${index}].mfgDate`}
																bind:value={item.manufacturedDate}
																class="focus:ring-opacity-50 block w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-blue-500"
															/>
														</div>
														<div>
															<label class="mb-1 block text-xs font-medium text-gray-700"
																>Expiry Date</label
															>
															<input
																type="date"
																name={`invoicedItems[${index}].expiryDate`}
																bind:value={item.expiryDate}
																class="focus:ring-opacity-50 block w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-blue-500"
															/>
														</div>
													</div>

													<!-- Row 3: Price and Total -->
													<div class="grid grid-cols-2 gap-3">
														<div>
															<label class="mb-1 block text-xs font-medium text-gray-700"
																>Price</label
															>
															<div class="relative">
																<span
																	class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500"
																>
																	$
																</span>
																<input
																	type="number"
																	name={`invoicedItems[${index}].price`}
																	bind:value={item.price}
																	step="0.01"
																	min="0"
																	placeholder="0.00"
																	class="focus:ring-opacity-50 block w-full rounded-lg border border-blue-200 bg-white py-2 pr-3 pl-7 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-blue-500"
																/>
															</div>
														</div>
														<div>
															<label class="mb-1 block text-xs font-medium text-gray-700"
																>Total</label
															>
															<div
																class="flex h-9 items-center rounded-lg bg-blue-100 px-3 font-medium text-blue-900"
															>
																${calculateItemTotal(item).toFixed(2)}
															</div>
														</div>
													</div>
												</div>

												<!-- Card Footer -->
												<div
													class="border-t border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-2"
												>
													<div class="text-xs text-gray-600">
														Last updated: {new Date().toLocaleDateString()}
													</div>
												</div>
											</div>
										{/each}
									</div>
								{/if}
							</div>
						</div>

						<!-- Discount and Notes Section - Two columns layout -->
						<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
							<!-- Discount Section -->
							<div class="rounded-xl border border-blue-100 bg-white p-5 shadow-sm">
								<h3 class="mb-4 flex items-center text-lg font-medium text-gray-800">
									<DollarSign size={18} class="mr-2 text-blue-600" />
									Discount
								</h3>
								<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<div class="space-y-2">
										<label for="discountType" class="text-sm font-medium text-gray-700">
											Discount Type
										</label>
										<select
											id="discountType"
											name="discountType"
											bind:value={$formData.discountType}
											class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
										>
											<option value="fixed">Fixed Amount</option>
											<option value="percentage">Percentage</option>
										</select>
									</div>
									<div class="space-y-2">
										<label for="discountValue" class="text-sm font-medium text-gray-700">
											{$formData.discountType === 'percentage' ? 'Discount (%)' : 'Discount Amount'}
										</label>
										<div class="relative">
											<span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
												{$formData.discountType === 'percentage' ? '%' : '$'}
											</span>
											<input
												type="number"
												id="discountValue"
												name="discountValue"
												bind:value={$formData.discountValue}
												min="0"
												step={$formData.discountType === 'percentage' ? '0.01' : '1'}
												max={$formData.discountType === 'percentage' ? '100' : null}
												placeholder={$formData.discountType === 'percentage' ? '0.00' : '0.00'}
												class="focus:ring-opacity-50 w-full rounded-lg border border-blue-200 bg-white py-2.5 pr-3 pl-7 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
											/>
										</div>
									</div>
								</div>
							</div>

							<!-- Notes Section -->
							<div class="rounded-xl border border-blue-100 bg-white p-5 shadow-sm">
								<label
									for="notes"
									class="mb-2 block flex items-center text-lg font-medium text-gray-800"
								>
									<FileText size={18} class="mr-2 text-blue-600" />
									Notes
								</label>
								<textarea
									id="notes"
									name="notes"
									bind:value={$formData.notes}
									rows="5"
									class="focus:ring-opacity-50 w-full resize-none rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
									placeholder="Add any additional notes or information..."
								></textarea>
							</div>
						</div>

						<!-- Summary Section -->
						<div
							class="rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-5 shadow-sm"
						>
							<h3 class="mb-4 flex items-center text-lg font-medium text-gray-800">
								<Receipt size={18} class="mr-2 text-blue-600" />
								Invoice Summary
							</h3>
							<div class="space-y-3 divide-y divide-blue-200">
								<div class="flex justify-between pb-3">
									<span class="text-gray-600">Subtotal:</span>
									<span class="font-medium text-gray-800"
										>Rs {calculateSubtotal($formData).toFixed(2)}</span
									>
								</div>
								<div class="flex justify-between py-3">
									<span class="text-gray-600">Discount:</span>
									<span class="font-medium text-red-600"
										>-Rs {calculateDiscount($formData).toFixed(2)}</span
									>
								</div>
								<div class="flex justify-between py-3">
									<span class="text-gray-600">Taxable Amount:</span>
									<span class="font-medium text-gray-800"
										>Rs {calculateTaxableAmount($formData).toFixed(2)}</span
									>
								</div>
								<div class="flex justify-between py-3">
									<span class="text-gray-600">VAT ({vatRate}%):</span>
									<span class="font-medium text-gray-800"
										>Rs {calculateVAT($formData).toFixed(2)}</span
									>
								</div>
								<div class="mt-3 flex justify-between rounded-lg bg-blue-100 p-3">
									<span class="text-lg font-semibold text-blue-900">Total:</span>
									<span class="text-lg font-bold text-blue-900">
										Rs {calculateTotal($formData).toFixed(2)}
									</span>
								</div>
							</div>
						</div>

						<!-- Action Buttons -->
						<div class="flex flex-col justify-end space-y-3 sm:flex-row sm:space-y-0 sm:space-x-4">
							<button
								type="button"
								class="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
								on:click={() => {
									dispatch('close');
								}}
							>
								Cancel
							</button>
							<button
								type="submit"
								class="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
								disabled={$isOperationOngoing}
							>
								{editMode ? 'Update' : 'Create'} Invoice
							</button>
						</div>
					</div>
				</form>
			{/if}
		</div>
	</div>
</div>
