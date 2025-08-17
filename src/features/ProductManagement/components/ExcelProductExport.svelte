<script>
	import { createEventDispatcher, onMount } from 'svelte';
	import * as XLSX from 'xlsx';
	import { products } from '../viewmodels/ProductManagerViewModel';
	import {
		Download,
		X,
		Check,
		XCircle,
		FileSpreadsheet,
		CheckCircle,
		Columns
	} from 'lucide-svelte';

	const dispatch = createEventDispatcher();

	// Export options
	let includeIds = false;
	let includeAttributes = true;
	let includeCreatedAt = false;
	let includeUpdatedAt = false;
	let includeAll = false;
	let selectedColumns = [
		{ field: 'name', label: 'Product Name', selected: true },
		{ field: 'brand', label: 'Brand', selected: true },
		{ field: 'subBrand', label: 'Sub Brand', selected: true },
		{ field: 'sku', label: 'SKU', selected: true },
		{ field: 'mrp', label: 'Market Price', selected: true },
		{ field: 'rlp', label: 'Retail List Price', selected: true },
		{ field: 'tenantId', label: 'Tenant', selected: true },
		{ field: 'categoryId', label: 'Category', selected: true },
		{ field: '_id', label: 'Product ID', selected: false },
		{ field: 'attributes', label: 'Attributes', selected: true },
		{ field: 'createdAt', label: 'Created Date', selected: false },
		{ field: 'updatedAt', label: 'Updated Date', selected: false }
	];

	// Export format options
	let exportFormat = 'xlsx';
	const exportFormats = [
		{ value: 'xlsx', label: 'Excel (.xlsx)' },
		{ value: 'csv', label: 'CSV (.csv)' }
	];

	// Export status
	let exporting = false;
	let exportSuccess = false;
	let exportError = null;

	// Select/Deselect all columns
	function toggleAllColumns() {
		includeAll = !includeAll;
		selectedColumns = selectedColumns.map((col) => {
			return { ...col, selected: includeAll };
		});

		// Update individual flags
		includeIds = includeAll;
		includeAttributes = includeAll;
		includeCreatedAt = includeAll;
		includeUpdatedAt = includeAll;
	}

	// Watch for specific checkbox changes
	$: {
		// Find and update the _id column when includeIds changes
		const idColIndex = selectedColumns.findIndex((col) => col.field === '_id');
		if (idColIndex !== -1) {
			selectedColumns[idColIndex].selected = includeIds;
		}

		// Find and update the attributes column when includeAttributes changes
		const attrColIndex = selectedColumns.findIndex((col) => col.field === 'attributes');
		if (attrColIndex !== -1) {
			selectedColumns[attrColIndex].selected = includeAttributes;
		}

		// Find and update the created date column when includeCreatedAt changes
		const createdColIndex = selectedColumns.findIndex((col) => col.field === 'createdAt');
		if (createdColIndex !== -1) {
			selectedColumns[createdColIndex].selected = includeCreatedAt;
		}

		// Find and update the updated date column when includeUpdatedAt changes
		const updatedColIndex = selectedColumns.findIndex((col) => col.field === 'updatedAt');
		if (updatedColIndex !== -1) {
			selectedColumns[updatedColIndex].selected = includeUpdatedAt;
		}
	}

	function formatDate(dateString) {
		const date = new Date(dateString);
		return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
	}

	function flattenAttributes(attributes) {
		if (!attributes || !Array.isArray(attributes) || attributes.length === 0) {
			return '';
		}

		return attributes
			.map((attr) => `${attr.name}: ${attr.value}${attr.unit ? attr.unit : ''}`)
			.join(', ');
	}

	async function exportToExcel() {
		try {
			exporting = true;
			exportSuccess = false;
			exportError = null;

			// Get the active columns
			const activeColumns = selectedColumns.filter((col) => col.selected);

			if (activeColumns.length === 0) {
				throw new Error('Please select at least one column to export');
			}

			// Prepare the data for export
			const dataToExport = $products.map((product) => {
				const row = {};

				activeColumns.forEach((column) => {
					if (column.field === 'attributes') {
						row[column.label] = flattenAttributes(product.attributes);
					} else if (column.field === 'createdAt' || column.field === 'updatedAt') {
						row[column.label] = product[column.field] ? formatDate(product[column.field]) : '';
					} else {
						row[column.label] = product[column.field] !== undefined ? product[column.field] : '';
					}
				});

				return row;
			});

			// Create workbook and worksheet
			const worksheet = XLSX.utils.json_to_sheet(dataToExport);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');

			// Generate and download the file
			if (exportFormat === 'xlsx') {
				XLSX.writeFile(workbook, 'products_export.xlsx');
			} else {
				XLSX.writeFile(workbook, 'products_export.csv', { bookType: 'csv' });
			}

			exportSuccess = true;
			setTimeout(() => {
				dispatch('close');
			}, 1500);
		} catch (error) {
			console.error('Export error:', error);
			exportError = error.message || 'Failed to export data';
		} finally {
			exporting = false;
		}
	}
</script>

<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
	<div class="w-full max-w-2xl rounded-xl bg-white shadow-2xl">
		<div class="border-b border-gray-200 p-6">
			<div class="flex items-center justify-between">
				<div class="flex items-center space-x-2">
					<FileSpreadsheet class="h-6 w-6 text-emerald-600" />
					<h2 class="text-xl font-bold text-gray-800">Export Products to Excel</h2>
				</div>
				<button
					on:click={() => dispatch('close')}
					class="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-500"
				>
					<X size={20} />
				</button>
			</div>
		</div>

		<div class="max-h-[70vh] overflow-y-auto p-6">
			{#if exportSuccess}
				<div class="flex flex-col items-center justify-center py-8">
					<CheckCircle class="mb-4 h-16 w-16 text-emerald-500" />
					<p class="text-lg font-medium text-gray-800">Export completed successfully!</p>
				</div>
			{:else if exportError}
				<div class="flex flex-col items-center justify-center py-8">
					<XCircle class="mb-4 h-16 w-16 text-red-500" />
					<p class="text-lg font-medium text-gray-800">Export failed</p>
					<p class="mt-2 text-red-500">{exportError}</p>
				</div>
			{:else}
				<!-- Export Format Options -->
				<div class="mb-6">
					<label class="mb-2 block text-sm font-medium text-gray-700">Export Format</label>
					<div class="flex space-x-4">
						{#each exportFormats as format}
							<label class="inline-flex items-center">
								<input
									type="radio"
									bind:group={exportFormat}
									value={format.value}
									class="form-radio text-blue-600"
								/>
								<span class="ml-2">{format.label}</span>
							</label>
						{/each}
					</div>
				</div>

				<!-- Select Columns Section -->
				<div class="mb-6">
					<div class="mb-2 flex items-center justify-between">
						<label class="block text-sm font-medium text-gray-700">Select Columns to Export</label>
						<button
							on:click={toggleAllColumns}
							class="flex items-center text-sm text-blue-600 hover:text-blue-800"
						>
							<Columns class="mr-1 h-4 w-4" />
							{includeAll ? 'Deselect All' : 'Select All'}
						</button>
					</div>

					<div class="grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-4 md:grid-cols-3">
						{#each selectedColumns as column, i}
							<label class="inline-flex items-center">
								<input
									type="checkbox"
									bind:checked={column.selected}
									class="form-checkbox rounded text-blue-600"
								/>
								<span class="ml-2 text-sm">{column.label}</span>
							</label>
						{/each}
					</div>
				</div>

				<!-- Common Options Section -->
				<div class="mb-6">
					<label class="mb-2 block text-sm font-medium text-gray-700">Additional Options</label>
					<div class="grid grid-cols-2 gap-4">
						<label class="inline-flex items-center">
							<input
								type="checkbox"
								bind:checked={includeIds}
								class="form-checkbox rounded text-blue-600"
							/>
							<span class="ml-2 text-sm">Include IDs</span>
						</label>
						<label class="inline-flex items-center">
							<input
								type="checkbox"
								bind:checked={includeAttributes}
								class="form-checkbox rounded text-blue-600"
							/>
							<span class="ml-2 text-sm">Include Attributes</span>
						</label>
						<label class="inline-flex items-center">
							<input
								type="checkbox"
								bind:checked={includeCreatedAt}
								class="form-checkbox rounded text-blue-600"
							/>
							<span class="ml-2 text-sm">Include Create Date</span>
						</label>
						<label class="inline-flex items-center">
							<input
								type="checkbox"
								bind:checked={includeUpdatedAt}
								class="form-checkbox rounded text-blue-600"
							/>
							<span class="ml-2 text-sm">Include Update Date</span>
						</label>
					</div>
				</div>

				<!-- Export Preview -->
				<div class="mb-6">
					<h3 class="mb-2 text-sm font-medium text-gray-700">
						Export Preview ({$products.length} items)
					</h3>
					<div class="overflow-x-auto rounded-lg border border-gray-200">
						<table class="min-w-full divide-y divide-gray-200">
							<thead class="bg-gray-50">
								<tr>
									{#each selectedColumns.filter((col) => col.selected) as column}
										<th
											class="px-3 py-2 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
										>
											{column.label}
										</th>
									{/each}
								</tr>
							</thead>
							<tbody class="divide-y divide-gray-200 bg-white">
								{#each $products.slice(0, 3) as product}
									<tr class="hover:bg-gray-50">
										{#each selectedColumns.filter((col) => col.selected) as column}
											<td class="px-3 py-2 text-xs whitespace-nowrap">
												{#if column.field === 'attributes'}
													{flattenAttributes(product.attributes)}
												{:else if column.field === 'createdAt' || column.field === 'updatedAt'}
													{product[column.field] ? formatDate(product[column.field]) : ''}
												{:else}
													{product[column.field] !== undefined ? product[column.field] : ''}
												{/if}
											</td>
										{/each}
									</tr>
								{/each}
								{#if $products.length > 3}
									<tr>
										<td
											colspan={selectedColumns.filter((col) => col.selected).length}
											class="px-3 py-2 text-center text-xs text-gray-500 italic"
										>
											...and {$products.length - 3} more items
										</td>
									</tr>
								{/if}
							</tbody>
						</table>
					</div>
				</div>
			{/if}
		</div>

		<div class="flex justify-end space-x-4 border-t border-gray-200 p-6">
			<button
				on:click={() => dispatch('close')}
				class="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
			>
				Cancel
			</button>
			<button
				on:click={exportToExcel}
				disabled={exporting || exportSuccess}
				class="flex items-center rounded-md border border-transparent bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:outline-none disabled:bg-emerald-300"
			>
				{#if exporting}
					<div
						class="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
					></div>
					Exporting...
				{:else}
					<Download class="mr-2 h-4 w-4" />
					Export {$products.length} Products
				{/if}
			</button>
		</div>
	</div>
</div>
