<script>
	import { onMount } from 'svelte';
	import { fade, slide, fly } from 'svelte/transition';
	import { writable } from 'svelte/store';
	import {
		Search,
		Trash2,
		FileText,
		Calendar,
		AlertCircle,
		Package,
		Tag,
		DollarSign,
		Hash,
		Save,
		CheckCircle,
		ArrowRight,
		Info,
		ChevronDown,
		ChevronUp,
		ChevronRight,
		ChevronLeft
	} from 'lucide-svelte';

	import {
		selectedInvoiceCode,
		selectedInvoice
	} from '../viewmodels/DistributorReturnManagerViewModel';

	import {
		fetchDistributorInvoiceByCode,
		handleCreateDistributorReturn
	} from '../viewmodels/DistributorReturnManagerViewModel';

	// Writable store to hold the form data
	const formData = writable({
		purchaseInvoiceId: '',
		returnReason: '',
		purchaseReturnDate: new Date().toISOString().split('T')[0], // Default to today's date
		notes: '',
		purchaseReturnItems: []
	});

	// Store for expanded item index
	const expandedItemIndex = writable(null);

	// Local variable to hold form items for better reactivity
	let returnItems = [];

	// Subscribe to formData to keep returnItems in sync
	const unsubscribeFormData = formData.subscribe((data) => {
		returnItems = [...data.purchaseReturnItems];
	});

	// Subscribe to selectedInvoice for reactivity
	const unsubscribeSelectedInvoice = selectedInvoice.subscribe((invoice) => {
		if (invoice) {
			formData.update((data) => {
				data.purchaseInvoiceId = invoice._id;
				data.purchaseReturnItems = invoice.invoicedItems.map((item) => ({
					...item
				}));
				return data;
			});
		}
	});

	// Clean up subscriptions
	onMount(() => {
		return () => {
			unsubscribeFormData();
			unsubscribeSelectedInvoice();
		};
	});

	// Fetch invoice by code
	async function handleSubmit(event) {
		event.preventDefault();

		// Update formData with current returnItems
		formData.update((data) => {
			data.purchaseReturnItems = returnItems;
			return data;
		});

		// Handle the submission logic here
		console.log('Form Submitted', $formData);

		try {
			await handleCreateDistributorReturn($formData);
			showSuccessMessage = true;
		} catch (error) {
			console.error(error);
		}
	}

	// Function to handle updating quantities, prices, etc.
	function updateItem(index, field, value) {
		returnItems[index][field] = value;
		returnItems = [...returnItems]; // Trigger reactivity

		formData.update((data) => {
			data.purchaseReturnItems = returnItems;
			return data;
		});
	}

	// Function to remove an item from the return list
	function removeItem(index) {
		returnItems.splice(index, 1);
		returnItems = [...returnItems]; // Trigger reactivity

		formData.update((data) => {
			data.purchaseReturnItems = returnItems;
			return data;
		});
	}

	// Fetch invoice data based on the code
	async function searchInvoice() {
		await fetchDistributorInvoiceByCode($selectedInvoiceCode);
		// The selectedInvoice subscription will handle updating the form data
	}

	// Calculate total amount of return items
	function calculateTotal() {
		return returnItems.reduce((total, item) => total + item.price * item.quantity, 0);
	}

	// Calculate total number of items being returned
	function calculateTotalItems() {
		return returnItems.reduce((total, item) => total + Number(item.quantity), 0);
	}

	let isSearching = false;
	let showSearchEmpty = false;
	let showSuccessMessage = false;

	function toggleItemExpand(index) {
		expandedItemIndex.update((current) => (current === index ? null : index));
	}

	async function handleSearch() {
		isSearching = true;
		showSearchEmpty = false;

		try {
			await searchInvoice();
			if (!$selectedInvoice) {
				showSearchEmpty = true;
			}
		} finally {
			isSearching = false;
		}
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
	<div
		class="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl"
		transition:fade={{ duration: 300 }}
	>
		<!-- Header Section -->
		<div class="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
			<h1 class="mb-2 flex items-center text-2xl font-bold">
				<FileText class="mr-3" size={28} />
				Distributor Return Form
			</h1>
			<p class="opacity-80">Process product returns seamlessly with this form</p>
		</div>

		<form on:submit={handleSubmit} class="p-6">
			{#if showSuccessMessage}
				<div
					class="mb-6 flex items-center justify-between rounded-lg bg-green-100 p-4 text-green-800"
					transition:fly={{ y: -20, duration: 300 }}
				>
					<div class="flex items-center">
						<CheckCircle size={20} class="mr-2 text-green-600" />
						<span class="font-medium">Return request submitted successfully!</span>
					</div>
				</div>
			{/if}

			<!-- Search Section -->
			<div class="mb-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
				<div class="border-b border-gray-100 bg-gray-50 p-4">
					<h2 class="text-lg font-semibold text-gray-800">Find Invoice</h2>
					<p class="text-sm text-gray-600">Enter the invoice code to begin the return process</p>
				</div>

				<div class="p-5">
					<label for="invoiceCode" class="mb-2 block text-sm font-medium text-gray-700">
						Invoice Code
					</label>
					<div class="flex gap-3">
						<div class="relative flex-1">
							<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
								<Search size={18} class="text-gray-400" />
							</div>
							<input
								type="text"
								id="invoiceCode"
								name="invoiceCode"
								class="w-full rounded-lg border border-gray-300 p-3 pl-10 shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
								placeholder="Enter invoice code to search"
								bind:value={$selectedInvoiceCode}
							/>
						</div>
						<button
							id="invoice-search"
							type="button"
							on:click={handleSearch}
							disabled={isSearching || !$selectedInvoiceCode}
							class="flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-white transition-all hover:from-blue-700 hover:to-indigo-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
						>
							{#if isSearching}
								<span
									class="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
								></span>
							{/if}
							<span>Search</span>
							{#if !isSearching}
								<ArrowRight size={18} class="ml-1" />
							{/if}
						</button>
					</div>
					{#if showSearchEmpty}
						<p class="mt-3 flex items-center text-sm text-red-600" transition:slide>
							<AlertCircle size={16} class="mr-2" />
							No invoice found with this code. Please check and try again.
						</p>
					{/if}
				</div>
			</div>

			{#if $selectedInvoice}
				<div transition:slide={{ duration: 300 }}>
					<!-- Invoice Details Section -->
					<div
						class="mb-8 overflow-hidden rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-sm"
					>
						<div class="border-b border-blue-100 p-4">
							<h2 class="flex items-center text-lg font-semibold text-blue-800">
								<FileText size={20} class="mr-2 text-blue-600" />
								Invoice Information
							</h2>
						</div>

						<div class="grid grid-cols-1 gap-6 p-5 md:grid-cols-2">
							<div class="rounded-lg bg-white p-4 shadow-sm">
								<span class="text-sm font-medium text-gray-500">Invoice Number</span>
								<div class="mt-1 flex items-center text-lg font-semibold text-gray-800">
									<Tag size={18} class="mr-2 text-blue-600" />
									{$selectedInvoiceCode}
								</div>
							</div>

							<div class="rounded-lg bg-white p-4 shadow-sm">
								<span class="text-sm font-medium text-gray-500">Return Date</span>
								<div class="mt-1 flex items-center space-x-2">
									<Calendar size={18} class="text-blue-600" />
									<input
										type="date"
										bind:value={$formData.purchaseReturnDate}
										class="border-0 p-0 text-lg font-semibold text-gray-800 focus:ring-0"
									/>
								</div>
							</div>
						</div>
					</div>

					<!-- Items to Return Section - REDESIGNED -->
					<div class="mb-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
						<div class="border-b border-gray-100 bg-gray-50 p-4">
							<h2 class="flex items-center text-lg font-semibold text-gray-800">
								<Package size={20} class="mr-2 text-blue-600" />
								Items to Return
							</h2>
							<p class="mt-1 text-sm text-gray-600">
								Review and modify the items you wish to return
							</p>
						</div>

						{#if returnItems.length === 0}
							<div class="p-8 text-center">
								<div
									class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100"
								>
									<Package size={28} class="text-gray-400" />
								</div>
								<h3 class="mb-1 text-lg font-medium text-gray-800">No items to return</h3>
								<p class="text-gray-500">Items from your invoice will appear here</p>
							</div>
						{:else}
							<div class="divide-y divide-gray-100">
								{#each returnItems as item, index}
									<div class="overflow-hidden">
										<div
											class="flex cursor-pointer items-center justify-between p-4 hover:bg-gray-50"
											class:bg-blue-50={$expandedItemIndex === index}
											on:click={() => toggleItemExpand(index)}
										>
											<div class="flex-1">
												<div class="flex items-start">
													<div class="mt-1 mr-3 rounded-md bg-indigo-100 p-2">
														<Package size={18} class="text-indigo-600" />
													</div>
													<div>
														<h3 class="text-md font-medium text-gray-800">
															{item.productSnapshot.name}
														</h3>
														<p class="text-sm text-gray-500">SKU: {item.productSnapshot.sku}</p>
													</div>
												</div>
											</div>

											<div class="flex items-center">
												<div class="mr-6 text-right">
													<div class="font-medium text-gray-900">
														${(item.quantity * item.price).toFixed(2)}
													</div>
													<div class="text-sm text-gray-500">{item.quantity} × ${item.price}</div>
												</div>
												<div class="flex-shrink-0">
													<div
														class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-500"
														on:click|stopPropagation={() => toggleItemExpand(index)}
													>
														{#if $expandedItemIndex === index}
															<ChevronDown size={16} />
														{:else}
															<ChevronRight size={16} />
														{/if}
													</div>
												</div>
											</div>
										</div>

										{#if $expandedItemIndex === index}
											<div
												class="border-t border-blue-100 bg-blue-50 p-4"
												transition:slide={{ duration: 200 }}
											>
												<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
													<div>
														<label class="mb-1 block text-sm font-medium text-gray-700"
															>Price per Unit</label
														>
														<div class="relative">
															<div
																class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
															>
																<DollarSign size={16} class="text-gray-400" />
															</div>
															<input
																type="number"
																value={item.price}
																on:input={(e) =>
																	updateItem(index, 'price', parseFloat(e.target.value))}
																class="w-full rounded-md border border-gray-300 p-2 pl-9 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
															/>
														</div>
													</div>

													<div>
														<label class="mb-1 block text-sm font-medium text-gray-700"
															>Quantity to Return</label
														>
														<div class="relative">
															<div
																class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
															>
																<Hash size={16} class="text-gray-400" />
															</div>
															<input
																type="number"
																value={item.quantity}
																min="1"
																on:input={(e) =>
																	updateItem(index, 'quantity', parseInt(e.target.value))}
																class="w-full rounded-md border border-gray-300 p-2 pl-9 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
															/>
														</div>
													</div>
												</div>

												<!-- Item return summary box -->
												<div class="mt-4 rounded-lg bg-white p-4 shadow-sm">
													<h4 class="font-medium text-gray-700">Item Return Summary</h4>
													<div class="mt-2 grid grid-cols-2 gap-2 text-sm">
														<div class="text-gray-600">Unit Price:</div>
														<div class="text-right font-medium">
															${parseFloat(item.price).toFixed(2)}
														</div>

														<div class="text-gray-600">Quantity:</div>
														<div class="text-right font-medium">{item.quantity}</div>

														<div class="text-gray-600">Subtotal:</div>
														<div class="text-right font-medium">
															${(item.quantity * item.price).toFixed(2)}
														</div>
													</div>
												</div>

												<div class="mt-4 flex justify-end">
													<button
														type="button"
														on:click|stopPropagation={() => removeItem(index)}
														class="flex items-center rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
													>
														<Trash2 size={16} class="mr-1" />
														Remove Item
													</button>
												</div>
											</div>
										{/if}
									</div>
								{/each}
							</div>
						{/if}
					</div>

					<!-- Return Summary Section -->

					<div class="mb-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow">
						<!-- Header -->
						<div
							class="border-b border-gray-200 bg-gradient-to-r from-indigo-500 to-purple-500 p-4"
						>
							<h2 class="flex items-center text-lg font-semibold text-white">
								<DollarSign size={20} class="mr-2" />
								Return Summary
							</h2>
						</div>

						<!-- Content -->
						<div class="p-6">
							<!-- Summary Cards -->
							<div class="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
								<div class="rounded-lg bg-gray-50 p-5 shadow-sm transition-all hover:shadow">
									<span class="block text-sm font-medium text-gray-600">Total Items Returned</span>
									<div class="mt-2 text-2xl font-bold text-gray-900">
										{calculateTotalItems()} items
									</div>
								</div>
								<div class="rounded-lg bg-gray-50 p-5 shadow-sm transition-all hover:shadow">
									<span class="block text-sm font-medium text-gray-600">Total Return Value</span>
									<div class="mt-2 flex items-center text-2xl font-bold text-gray-900">
										<DollarSign size={20} class="mr-1 text-green-600" />
										<span>${calculateTotal().toFixed(2)}</span>
									</div>
								</div>
							</div>

							<!-- Return Items Table -->
							{#if returnItems.length > 0}
								<div class="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
									<table class="w-full text-sm">
										<thead>
											<tr class="bg-gray-50 text-left">
												<th class="px-6 py-3 font-medium text-gray-700">Product</th>
												<th class="px-6 py-3 text-right font-medium text-gray-700">Quantity</th>
												<th class="px-6 py-3 text-right font-medium text-gray-700">Total</th>
											</tr>
										</thead>
										<tbody class="divide-y divide-gray-100">
											{#each returnItems as item}
												<tr class="hover:bg-gray-50">
													<td class="px-6 py-4">
														<div class="font-medium text-gray-800">{item.productSnapshot.name}</div>
														<div class="mt-1 text-xs text-gray-500">SKU: {item.productSnapshot.sku}</div>
													</td>
													<td class="px-6 py-4 text-right font-medium">{item.quantity}</td>
													<td class="px-6 py-4 text-right font-medium text-gray-900">
														${(item.quantity * item.price).toFixed(2)}
													</td>
												</tr>
											{/each}
										</tbody>
										<tfoot>
											<tr class="bg-gray-50 font-medium">
												<td class="px-6 py-3 text-gray-700">Total</td>
												<td class="px-6 py-3 text-right text-gray-700">{calculateTotalItems()}</td>
												<td class="px-6 py-3 text-right font-bold text-gray-900"
													>${calculateTotal().toFixed(2)}</td
												>
											</tr>
										</tfoot>
									</table>
								</div>
							{:else}
								<div class="rounded-lg bg-gray-50 p-8 text-center">
									<p class="text-gray-500">No return items to display</p>
								</div>
							{/if}
						</div>
					</div>

					<!-- Additional Information Section -->
					<div class="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
						<div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
							<label for="returnReason" class="mb-2 block text-sm font-medium text-gray-700">
								Return Reason <span class="text-red-500">*</span>
							</label>
							<div class="relative">
								<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
									<AlertCircle size={18} class="text-gray-400" />
								</div>
								<input
									type="text"
									id="returnReason"
									name="returnReason"
									required
									class="w-full rounded-lg border border-gray-300 p-3 pl-10 shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
									placeholder="Why are you returning these items?"
									bind:value={$formData.returnReason}
								/>
							</div>
						</div>

						<div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
							<label for="notes" class="mb-2 block text-sm font-medium text-gray-700">
								Additional Notes
							</label>
							<textarea
								id="notes"
								name="notes"
								rows="3"
								class="w-full rounded-lg border border-gray-300 p-3 shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
								placeholder="Any additional information about this return"
								bind:value={$formData.notes}
							></textarea>
						</div>
					</div>
				</div>
			{/if}

			<!-- Submit Button -->
			<button
				type="submit"
				disabled={!$selectedInvoice || returnItems.length === 0 || !$formData.returnReason}
				class="mt-4 flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 text-white shadow-lg transition-all hover:from-blue-700 hover:to-indigo-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
			>
				<Save size={20} class="mr-2" />
				Submit Return Request
			</button>
		</form>
	</div>
</div>
