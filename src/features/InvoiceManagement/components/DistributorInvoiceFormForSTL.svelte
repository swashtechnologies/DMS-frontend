<script>
	import { onMount, beforeUpdate } from 'svelte';
	import { writable } from 'svelte/store';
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
	import { handleTenantChange } from '../viewmodels/DistributorInvoiceManagerViewModel';
	import {
		calculateItemTotal,
		calculateSubtotal,
		calculateDiscount,
		calculateTotal,
		calculateVAT,
		calculateTaxableAmount
	} from '../viewmodels/DistributorInvoiceManagerViewModel';
	// Props
	export let editMode = false;
	export let invoice = null; // For edit mode, pass the existing invoice
	let vatRate = 13;

	const initialValues = {
		tenantId: invoice?.tenantId || ($userStore.role == 'DIST' || $userStore.role == 'STL' ? $userStore.tenantId : ''),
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
		paidAmount: invoice?.paidAmount || 0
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

		// If user is ADMIN and there's a tenant ID selected, fetch distributors
		if ($userStore.role === 'ADMIN' && $formData.tenantId) {
			handleTenantChange({ target: { value: $formData.tenantId } });
		}
		
		// If user is STL, fetch distributors for their tenant
		if ($userStore.role === 'STL' && $formData.tenantId) {
			handleTenantChange({ target: { value: $formData.tenantId } });
		}
	});
</script>

<div class="min-h-screen bg-gradient-to-r from-blue-50 to-indigo-50 py-8">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<div class="overflow-hidden rounded-xl bg-white shadow-lg">
			<div class="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-4">
				<h2 class="text-2xl font-bold text-white">
					{editMode ? 'Edit' : 'Create'} Distributor Invoice
				</h2>
			</div>

			{#if $isOperationOngoing}
				<div class="flex items-center justify-center py-16">
					<div
						class="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-blue-500"
					></div>
					<span class="ml-3 text-lg text-gray-600">Processing...</span>
				</div>
			{:else}
				<form on:submit={handleSubmit} class="p-4 md:p-6">
					<div class="space-y-6 md:space-y-8">
						<!-- Header Section -->
						<div class="rounded-lg border border-gray-200 bg-gray-50 p-4 md:p-5">
							<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
								<!-- Show tenant selection only for admin -->
								{#if $userStore.role === 'ADMIN'}
									<div>
										<label for="tenantId" class="mb-1 block text-sm font-medium text-gray-700">
											Tenant <span class="text-red-500">*</span>
										</label>
										<select
											id="tenantId"
											name="tenantId"
											bind:value={$formData.tenantId}
											on:change={handleTenantChange}
											class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
										>
											<option value="">Select Tenant</option>
											{#each $tenants as tenant}
												<option value={tenant._id}>{tenant.name}</option>
											{/each}
										</select>
									</div>

									<div>
										<label for="distributorId" class="mb-1 block text-sm font-medium text-gray-700">
											Distributor <span class="text-red-500">*</span>
										</label>
										<select
											id="distributorId"
											name="distributorId"
											bind:value={$formData.distributorId}
											disabled={!$formData.tenantId}
											class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
										>
											<option value="">Select Distributor</option>
											{#each $distributors as distributor}
												<option value={distributor._id}>{distributor.username}</option>
											{/each}
										</select>
									</div>
								{:else if $userStore.role === 'STL'}
									<!-- For STL role, tenant is pre-selected but distributor needs to be selected -->
									<div>
										<label for="distributorId" class="mb-1 block text-sm font-medium text-gray-700">
											Distributor <span class="text-red-500">*</span>
										</label>
										<select
											id="distributorId"
											name="distributorId"
											bind:value={$formData.distributorId}
											class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
										>
											<option value="">Select Distributor</option>
											{#each $distributors as distributor}
												<option value={distributor._id}>{distributor.username}</option>
											{/each}
										</select>
									</div>
								{/if}

								<div>
									<label for="supplierId" class="mb-1 block text-sm font-medium text-gray-700">
										Supplier <span class="text-red-500">*</span>
									</label>
									<select
										id="supplierId"
										name="supplierId"
										bind:value={$formData.supplierId}
										class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
									>
										<option value="">Select Supplier</option>
										{#each $suppliers as supplier}
											<option value={supplier._id}>{supplier.name}</option>
										{/each}
									</select>
								</div>

								<div>
									<label for="invoicedDate" class="mb-1 block text-sm font-medium text-gray-700">
										Invoice Date <span class="text-red-500">*</span>
									</label>
									<input
										type="date"
										id="invoicedDate"
										name="invoicedDate"
										bind:value={$formData.invoicedDate}
										class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label for="invoicedNumber" class="mb-1 block text-sm font-medium text-gray-700">
										Invoice Number <span class="text-red-500">*</span>
									</label>
									<input
										type="text"
										id="invoiceNumber"
										placeholder="Enter Invoice Number"
										name="invoiceNumber"
										bind:value={$formData.invoiceNumber}
										class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
									/>
								</div>
							</div>

							<!-- Read-only fields for edit mode -->
							{#if editMode}
								<div
									class="mt-5 grid grid-cols-1 gap-4 border-t border-gray-200 pt-5 sm:grid-cols-2 lg:grid-cols-3"
								>
									<div>
										<label for="invoiceNumber" class="mb-1 block text-sm font-medium text-gray-700">
											Invoice Number
										</label>
										<div
											class="rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-700"
										>
											{$formData.invoiceNumber}
										</div>
									</div>

									<div>
										<label for="status" class="mb-1 block text-sm font-medium text-gray-700">
											Status
										</label>
										<div class="flex items-center">
											<div
												class="
																							rounded-full px-3 py-1 text-xs font-medium
																							{$formData.status === 'PENDING'
													? 'bg-yellow-100 text-yellow-800'
													: $formData.status === 'APPROVED'
														? 'bg-green-100 text-green-800'
														: $formData.status === 'REJECTED'
															? 'bg-red-100 text-red-800'
															: 'bg-gray-100 text-gray-800'}
																					"
											>
												{$formData.status}
											</div>
										</div>
									</div>

									<div>
										<label for="paymentStatus" class="mb-1 block text-sm font-medium text-gray-700">
											Payment Status
										</label>
										<div class="flex items-center">
											<div
												class="
																							rounded-full px-3 py-1 text-xs font-medium
																							{$formData.paymentStatus === 'PENDING'
													? 'bg-yellow-100 text-yellow-800'
													: $formData.paymentStatus === 'PAID'
														? 'bg-green-100 text-green-800'
														: $formData.paymentStatus === 'PARTIAL'
															? 'bg-blue-100 text-blue-800'
															: 'bg-gray-100 text-gray-800'}
																					"
											>
												{$formData.paymentStatus}
											</div>
										</div>
									</div>

									{#if $formData.status === 'REJECTED'}
										<div class="col-span-full">
											<label
												for="rejectedReason"
												class="mb-1 block text-sm font-medium text-gray-700"
											>
												Rejection Reason
											</label>
											<div
												class="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
											>
												{$formData.rejectedReason}
											</div>
										</div>
									{/if}
								</div>
							{/if}
						</div>

						<!-- Invoiced Items Section -->
						<div class="overflow-hidden rounded-lg border border-gray-200 bg-white">
							<div
								class="flex flex-col justify-between border-b border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center"
							>
								<h3 class="mb-2 text-lg font-medium text-gray-700 sm:mb-0">
									Invoice Items <span class="text-red-500">*</span>
								</h3>
								<button
									type="button"
									class="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
									on:click={addInvoiceItem}
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="mr-1 h-4 w-4"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M12 4v16m8-8H4"
										/>
									</svg>
									Add Item
								</button>
							</div>

							<div class="overflow-x-auto">
								<table class="min-w-full divide-y divide-gray-200">
									<thead class="bg-gray-50">
										<tr>
											<th
												scope="col"
												class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
											>
												Product
											</th>
											<th
												scope="col"
												class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
											>
												Batch
											</th>
											<th
												scope="col"
												class="hidden px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase md:table-cell"
											>
												Mfg Date
											</th>
											<th
												scope="col"
												class="hidden px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase md:table-cell"
											>
												Expiry Date
											</th>
											<th
												scope="col"
												class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
											>
												Price
											</th>
											<th
												scope="col"
												class="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
											>
												Qty
											</th>
											<th
												scope="col"
												class="px-4 py-3 text-right text-xs font-medium tracking-wider text-gray-500 uppercase"
											>
												Total
											</th>
											<th
												scope="col"
												class="px-4 py-3 text-center text-xs font-medium tracking-wider text-gray-500 uppercase"
											>
												Actions
											</th>
										</tr>
									</thead>
									<tbody class="divide-y divide-gray-200 bg-white">
										{#each $formData.invoicedItems as item, index}
											<tr class="hover:bg-gray-50">
												<td class="px-4 py-3">
													<select
														name={`invoicedItems[${index}].productId`}
														bind:value={item.productId}
														on:change={(e) => handleProductChange(index, e.target.value)}
														class="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
													>
														<option value="">Select Product</option>
														{#each $products as product}
															<option value={product._id}>{product.name}</option>
														{/each}
													</select>
												</td>

												<td class="px-4 py-3">
													<input
														type="text"
														name={`invoicedItems[${index}].batch`}
														bind:value={item.batch}
														placeholder="Batch #"
														class="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
													/>
												</td>

												<td class="hidden px-4 py-3 md:table-cell">
													<input
														type="date"
														name={`invoicedItems[${index}].mfgDate`}
														bind:value={item.manufacturedDate}
														class="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
													/>
												</td>

												<td class="hidden px-4 py-3 md:table-cell">
													<input
														type="date"
														name={`invoicedItems[${index}].expiryDate`}
														bind:value={item.expiryDate}
														class="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
													/>
												</td>

												<td class="px-4 py-3">
													<input
														type="number"
														name={`invoicedItems[${index}].price`}
														bind:value={item.price}
														step="0.01"
														min="0"
														placeholder="0.00"
														class="block w-15 rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
													/>
												</td>

												<td class="px-4 py-3">
													<input
														type="number"
														name={`invoicedItems[${index}].quantity`}
														bind:value={item.quantity}
														min="1"
														placeholder="1"
														class="block w-15 rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
													/>
												</td>

												<td class="px-4 py-3 text-right font-medium">
													${calculateItemTotal(item).toFixed(2)}
												</td>

												<td class="px-4 py-3 text-center">
													<button
														type="button"
														on:click={() => removeInvoiceItem(index)}
														class="text-red-600 hover:text-red-900 focus:outline-none"
													>
														<svg
															xmlns="http://www.w3.org/2000/svg"
															class="h-5 w-5"
															fill="none"
															viewBox="0 0 24 24"
															stroke="currentColor"
														>
															<path
																stroke-linecap="round"
																stroke-linejoin="round"
																stroke-width="2"
																d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
															/>
														</svg>
													</button>
												</td>
											</tr>
										{/each}
										{#if $formData.invoicedItems.length === 0}
											<tr>
												<td colspan="8" class="px-4 py-6 text-center text-gray-500">
													No items added yet. Click "Add Item" to begin.
												</td>
											</tr>
										{/if}
									</tbody>
								</table>
							</div>
						</div>

						<!-- Discount Section -->
						<div class="rounded-lg border border-gray-200 bg-white p-4 md:p-5">
							<h3 class="mb-4 text-lg font-medium text-gray-700">Discount</h3>
							<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<div>
									<label for="discountType" class="mb-1 block text-sm font-medium text-gray-700">
										Discount Type
									</label>
									<select
										id="discountType"
										name="discountType"
										bind:value={$formData.discountType}
										class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
									>
										<option value="fixed">Fixed Amount</option>
										<option value="percentage">Percentage</option>
									</select>
								</div>
								<div>
									<label for="discountValue" class="mb-1 block text-sm font-medium text-gray-700">
										{$formData.discountType === 'percentage' ? 'Discount (%)' : 'Discount Amount'}
									</label>
									<input
										type="number"
										id="discountValue"
										name="discountValue"
										bind:value={$formData.discountValue}
										min="0"
										step={$formData.discountType === 'percentage' ? '0.01' : '1'}
										max={$formData.discountType === 'percentage' ? '100' : null}
										placeholder={$formData.discountType === 'percentage' ? '0.00 %' : '0.00'}
										class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
									/>
								</div>
							</div>
						</div>

						<!-- Notes Section -->
						<div class="rounded-lg border border-gray-200 bg-white p-4 md:p-5">
							<label for="notes" class="mb-1 block text-sm font-medium text-gray-700">
								Notes
							</label>
							<textarea
								id="notes"
								name="notes"
								bind:value={$formData.notes}
								rows="3"
								class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
								placeholder="Add any additional notes or information..."
							></textarea>
						</div>

						<!-- Summary Section -->
						<div class="rounded-lg border border-gray-200 bg-white p-4 md:p-5">
							<h3 class="mb-4 text-lg font-medium text-gray-700">Invoice Summary</h3>
							<div class="space-y-2">
								<div class="flex justify-between border-b border-gray-100 pb-2">
									<span class="text-gray-600">Subtotal:</span>
									<span class="font-medium">${calculateSubtotal($formData).toFixed(2)}</span>
								</div>
								<div class="flex justify-between border-b border-gray-100 pb-2">
									<span class="text-gray-600">Discount:</span>
									<span class="font-medium text-red-600"
										>-${calculateDiscount($formData).toFixed(2)}</span
									>
								</div>
								<div class="flex justify-between border-b border-gray-100 pb-2">
									<span class="text-gray-600">Taxable Amount:</span>
									<span class="font-medium">${calculateTaxableAmount($formData).toFixed(2)}</span>
								</div>
								<div class="flex justify-between border-b border-gray-100 pb-2">
									<span class="text-gray-600">VAT ({vatRate}%):</span>
									<span class="font-medium">${calculateVAT($formData).toFixed(2)}</span>
								</div>
								<div class="flex justify-between pt-2">
									<span class="text-lg font-semibold text-gray-700">Total:</span>
									<span class="text-lg font-bold text-indigo-700"
										>${calculateTotal($formData).toFixed(2)}</span
									>
								</div>
							</div>
						</div>

						<!-- Action Buttons -->
						<div class="flex flex-col justify-end space-y-3 sm:flex-row sm:space-y-0 sm:space-x-4">
							<button
								type="button"
								class="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
								on:click={() => {}}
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