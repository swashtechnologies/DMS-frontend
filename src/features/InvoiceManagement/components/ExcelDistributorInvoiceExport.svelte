<script>
	import {
		FileDown,
		Download,
		FileSpreadsheet,
		CheckCircle,
		AlertTriangle,
		Loader
	} from 'lucide-svelte';
	import { createEventDispatcher } from 'svelte';
	import * as XLSX from 'xlsx';
	import createAssetUrl from '$lib/createAssetUrl';

	export let selectedDistributorInvoiceIds = [];
	export let distributorInvoiceList = [];
	export let isDistributorInvoiceLoading = false;
	export let disabled = false;

	const dispatch = createEventDispatcher();

	let isExporting = false;
	let exportStatus = '';
	let exportMessage = '';

	// Helper function to format date
	function formatDate(dateString) {
		if (!dateString) return 'N/A';
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			day: '2-digit',
			month: 'short',
			year: 'numeric'
		});
	}

	// Helper function for styling buttons
	function getButtonClass(type) {
		const baseClass =
			'flex items-center rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2';

		if (type === 'primary') {
			return `${baseClass} bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 disabled:bg-blue-300`;
		}

		return `${baseClass} bg-gray-100 text-gray-800 hover:bg-gray-200 focus:ring-gray-500 disabled:bg-gray-100 disabled:text-gray-400`;
	}

	// Function to convert distributor invoice data to Excel-friendly format
	function prepareInvoiceDataForExport(invoice) {
		// Basic invoice info
		const baseData = {
			'Invoice Number': invoice.invoiceNumber,
			Status: invoice.status,
			'Invoice Date': formatDate(invoice.invoicedDate),
			'Total Amount': invoice.totalAmount,
			'Discount Type': invoice.discountType,
			'Discount Value': invoice.discountValue,
			'Payment Status': invoice.paymentStatus,
			'Paid Amount': invoice.paidAmount,
			Notes: invoice.notes,
			'Created Date': formatDate(invoice.createdAt),
			'Distributor Name': invoice.distributor?.username || 'N/A',
			'Distributor Email': invoice.distributor?.email || 'N/A',
			'Distributor Phone': invoice.distributor?.phoneNumber || 'N/A',
			'Supplier Name': invoice.supplier?.name || 'N/A',
			'Supplier Email': invoice.supplier?.email || 'N/A',
			'Supplier Phone': invoice.supplier?.phoneNumber || 'N/A',
			'Tenant Name': invoice.tenant?.name || 'N/A'
		};

		// If no invoiced items, return just the base data
		if (!invoice.invoicedItems || invoice.invoicedItems.length === 0) {
			return [baseData];
		}

		// Create a row for each invoiced item
		return invoice.invoicedItems.map((item, index) => {
			return {
				...baseData,
				'Item #': index + 1,
				'Product Name': item.productSnapshot?.name || 'N/A',
				'Product SKU': item.productSnapshot?.sku || 'N/A',
				Batch: item.batch || 'N/A',
				'Manufacturing Date': formatDate(item.manufacturedDate),
				'Expiry Date': formatDate(item.expiryDate),
				Price: item.price,
				Quantity: item.quantity,
				'Item Total': item.price * item.quantity
			};
		});
	}

	// Export a single distributor invoice
	async function exportSingleDistributorInvoiceRecord(invoiceId) {
		try {
			isExporting = true;
			exportStatus = '';

			// Find the invoice in the list
			const invoice = distributorInvoiceList.find((inv) => inv._id === invoiceId);

			if (!invoice) {
				throw new Error('Invoice not found');
			}

			// Prepare data for export
			const dataToExport = prepareInvoiceDataForExport(invoice);

			// Create a new workbook and add the data
			const workbook = XLSX.utils.book_new();
			const worksheet = XLSX.utils.json_to_sheet(dataToExport);

			// Add more generous formatting to the worksheet (column widths)
			const columnWidths = Object.keys(dataToExport[0]).map((key) => {
				const baseWidth = Math.max(key.length, 15);
				// Provide extra space for certain columns
				if (key.includes('Name') || key.includes('Notes')) {
					return { wch: baseWidth + 10 };
				} else if (key.includes('Date')) {
					return { wch: baseWidth + 5 };
				} else if (key.includes('Email')) {
					return { wch: baseWidth + 15 };
				} else {
					return { wch: baseWidth + 3 };
				}
			});
			worksheet['!cols'] = columnWidths;

			// Add the worksheet to the workbook
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Invoice Details');

			// Add a second sheet for distributor path
			if (invoice.distributorPath && invoice.distributorPath.length > 0) {
				const pathData = invoice.distributorPath.map((person) => ({
					Role: person.role || 'N/A',
					Name: person.username || 'N/A',
					Email: person.email || 'N/A',
					Phone: person.phoneNumber || 'N/A'
				}));

				const pathWorksheet = XLSX.utils.json_to_sheet(pathData);

				// Set column widths for distributor path sheet
				const pathColumnWidths = Object.keys(pathData[0]).map((key) => {
					const baseWidth = Math.max(key.length, 15);
					if (key.includes('Name') || key.includes('Email')) {
						return { wch: baseWidth + 15 };
					} else {
						return { wch: baseWidth + 5 };
					}
				});
				pathWorksheet['!cols'] = pathColumnWidths;

				XLSX.utils.book_append_sheet(workbook, pathWorksheet, 'Distributor Path');
			}

			// Generate filename
			const fileName = `Distributor_Invoice_${invoice.invoiceNumber}_${new Date().toISOString().slice(0, 10)}.xlsx`;

			// Export the workbook
			XLSX.writeFile(workbook, fileName);

			// Set success message
			exportStatus = 'success';
			exportMessage = `Successfully exported invoice ${invoice.invoiceNumber}`;

			// Notify parent component
			dispatch('export', { success: true, invoiceId, message: exportMessage });
		} catch (error) {
			console.error('Error exporting invoice:', error);
			exportStatus = 'error';
			exportMessage = `Failed to export: ${error.message}`;

			// Notify parent component
			dispatch('export', { success: false, error: error.message });
		} finally {
			isExporting = false;

			// Clear status message after 5 seconds
			setTimeout(() => {
				exportStatus = '';
				exportMessage = '';
			}, 5000);
		}
	}

	// Export multiple distributor invoices
	async function exportMultipleDistributorInvoiceRecords(invoiceIds) {
		try {
			isExporting = true;
			exportStatus = '';

			// Create a new workbook
			const workbook = XLSX.utils.book_new();

			// Add summary sheet
			const summaryData = invoiceIds
				.map((id) => {
					const invoice = distributorInvoiceList.find((inv) => inv._id === id);
					if (!invoice) return null;

					// Extract distributor hierarchy information
					const nsm = invoice.distributorPath?.find((d) => d.role === 'NSM')?.username || 'N/A';
					const rsm = invoice.distributorPath?.find((d) => d.role === 'RSM')?.username || 'N/A';
					const asm = invoice.distributorPath?.find((d) => d.role === 'ASM')?.username || 'N/A';
					const stl = invoice.distributorPath?.find((d) => d.role === 'STL')?.username || 'N/A';

					return {
						'Invoice Number': invoice.invoiceNumber,
						'Invoice Date': formatDate(invoice.invoicedDate),
						Distributor: invoice.distributor?.username || 'N/A',
						NSM: nsm,
						RSM: rsm,
						ASM: asm,
						STL: stl,
						'Total Amount': invoice.totalAmount,
						'Payment Status': invoice.paymentStatus,
						Status: invoice.status
					};
				})
				.filter((item) => item !== null);

			if (summaryData.length === 0) {
				throw new Error('No valid invoices found');
			}

			const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData);

			// Set column widths for summary sheet
			const summaryColumnWidths = Object.keys(summaryData[0]).map((key) => {
				const baseWidth = Math.max(key.length, 15);
				// Provide extra space for certain columns
				if (
					key.includes('Distributor') ||
					key.includes('NSM') ||
					key.includes('RSM') ||
					key.includes('ASM') ||
					key.includes('STL')
				) {
					return { wch: baseWidth + 10 };
				} else if (key.includes('Date')) {
					return { wch: baseWidth + 5 };
				} else {
					return { wch: baseWidth + 3 };
				}
			});
			summaryWorksheet['!cols'] = summaryColumnWidths;

			XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Invoices Summary');

			// Add individual sheets for each invoice
			for (const id of invoiceIds) {
				const invoice = distributorInvoiceList.find((inv) => inv._id === id);
				if (!invoice) continue;

				const dataToExport = prepareInvoiceDataForExport(invoice);
				const worksheet = XLSX.utils.json_to_sheet(dataToExport);

				// Add the worksheet to the workbook with invoice number as sheet name
				XLSX.utils.book_append_sheet(workbook, worksheet, invoice.invoiceNumber.substring(0, 30));
			}

			// Generate filename
			const fileName = `Multiple_Distributor_Invoices_${new Date().toISOString().slice(0, 10)}.xlsx`;

			// Export the workbook
			XLSX.writeFile(workbook, fileName);

			// Set success message
			exportStatus = 'success';
			exportMessage = `Successfully exported ${summaryData.length} invoices`;

			// Notify parent component
			dispatch('export', { success: true, count: summaryData.length, message: exportMessage });
		} catch (error) {
			console.error('Error exporting invoices:', error);
			exportStatus = 'error';
			exportMessage = `Failed to export: ${error.message}`;

			// Notify parent component
			dispatch('export', { success: false, error: error.message });
		} finally {
			isExporting = false;

			// Clear status message after 5 seconds
			setTimeout(() => {
				exportStatus = '';
				exportMessage = '';
			}, 5000);
		}
	}

	// Export all distributor invoices
	async function exportAllDistributorInvoiceRecords() {
		try {
			isExporting = true;
			exportStatus = '';

			if (distributorInvoiceList.length === 0) {
				throw new Error('No invoices available to export');
			}

			// Create a new workbook
			const workbook = XLSX.utils.book_new();

			// Add summary sheet
			const summaryData = distributorInvoiceList.map((invoice) => {
				// Extract distributor hierarchy information
				const nsm = invoice.distributorPath?.find((d) => d.role === 'NSM')?.username || 'N/A';
				const rsm = invoice.distributorPath?.find((d) => d.role === 'RSM')?.username || 'N/A';
				const asm = invoice.distributorPath?.find((d) => d.role === 'ASM')?.username || 'N/A';
				const stl = invoice.distributorPath?.find((d) => d.role === 'STL')?.username || 'N/A';

				return {
					'Invoice Number': invoice.invoiceNumber,
					'Invoice Date': formatDate(invoice.invoicedDate),
					Distributor: invoice.distributor?.username || 'N/A',
					NSM: nsm,
					RSM: rsm,
					ASM: asm,
					STL: stl,
					'Total Amount': invoice.totalAmount,
					'Payment Status': invoice.paymentStatus,
					Status: invoice.status
				};
			});

			const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData);

			// Set column widths for summary sheet
			const summaryColumnWidths = Object.keys(summaryData[0]).map((key) => {
				const baseWidth = Math.max(key.length, 15);
				// Provide extra space for certain columns
				if (
					key.includes('Distributor') ||
					key.includes('NSM') ||
					key.includes('RSM') ||
					key.includes('ASM') ||
					key.includes('STL')
				) {
					return { wch: baseWidth + 10 };
				} else if (key.includes('Date')) {
					return { wch: baseWidth + 5 };
				} else {
					return { wch: baseWidth + 3 };
				}
			});
			summaryWorksheet['!cols'] = summaryColumnWidths;

			XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'All Invoices Summary');

			// Add a consolidated items sheet
			const allItemsData = [];
			distributorInvoiceList.forEach((invoice) => {
				if (invoice.invoicedItems && invoice.invoicedItems.length > 0) {
					invoice.invoicedItems.forEach((item) => {
						allItemsData.push({
							'Invoice Number': invoice.invoiceNumber,
							Distributor: invoice.distributor?.username || 'N/A',
							'Product Name': item.productSnapshot?.name || 'N/A',
							'Product SKU': item.productSnapshot?.sku || 'N/A',
							Batch: item.batch || 'N/A',
							'Manufacturing Date': formatDate(item.manufacturedDate),
							'Expiry Date': formatDate(item.expiryDate),
							Price: item.price,
							Quantity: item.quantity,
							'Item Total': item.price * item.quantity
						});
					});
				}
			});

			if (allItemsData.length > 0) {
				const itemsWorksheet = XLSX.utils.json_to_sheet(allItemsData);

				// Set column widths for all items sheet
				const itemsColumnWidths = Object.keys(allItemsData[0]).map((key) => {
					const baseWidth = Math.max(key.length, 15);
					if (key.includes('Product Name') || key.includes('Distributor')) {
						return { wch: baseWidth + 15 };
					} else if (key.includes('Date')) {
						return { wch: baseWidth + 5 };
					} else {
						return { wch: baseWidth + 3 };
					}
				});
				itemsWorksheet['!cols'] = itemsColumnWidths;

				XLSX.utils.book_append_sheet(workbook, itemsWorksheet, 'All Invoiced Items');
			}

			// Generate filename with tenant name if available
			const tenantName = distributorInvoiceList[0]?.tenant?.name || 'All';
			const fileName = `${tenantName}_All_Distributor_Invoices_${new Date().toISOString().slice(0, 10)}.xlsx`;

			// Export the workbook
			XLSX.writeFile(workbook, fileName);

			// Set success message
			exportStatus = 'success';
			exportMessage = `Successfully exported all ${distributorInvoiceList.length} invoices`;

			// Notify parent component
			dispatch('export', {
				success: true,
				count: distributorInvoiceList.length,
				message: exportMessage
			});
		} catch (error) {
			console.error('Error exporting all invoices:', error);
			exportStatus = 'error';
			exportMessage = `Failed to export: ${error.message}`;

			// Notify parent component
			dispatch('export', { success: false, error: error.message });
		} finally {
			isExporting = false;

			// Clear status message after 5 seconds
			setTimeout(() => {
				exportStatus = '';
				exportMessage = '';
			}, 5000);
		}
	}
</script>

<div class="flex flex-wrap items-center gap-3">
	<!-- Export Single Distributor Invoice -->
	{#if selectedDistributorInvoiceIds.length === 1}
		<button
			on:click={() => exportSingleDistributorInvoiceRecord(selectedDistributorInvoiceIds[0])}
			disabled={disabled || isDistributorInvoiceLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export Distributor Invoice
			{/if}
		</button>
		<!-- Export Selected Distributor Invoices -->
	{:else if selectedDistributorInvoiceIds.length > 1}
		<button
			on:click={() => exportMultipleDistributorInvoiceRecords(selectedDistributorInvoiceIds)}
			disabled={disabled || isDistributorInvoiceLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export {selectedDistributorInvoiceIds.length} Distributor Invoices
			{/if}
		</button>
	{/if}
	<!-- Export All Distributor Invoices -->
	<button
		on:click={exportAllDistributorInvoiceRecords}
		disabled={disabled ||
			isDistributorInvoiceLoading ||
			distributorInvoiceList.length === 0 ||
			isExporting}
		class={getButtonClass('secondary')}
	>
		{#if isExporting}
			<Loader size={16} class="mr-2 animate-spin" />
			Exporting All...
		{:else}
			<FileSpreadsheet size={16} class="mr-2" />
			Export All {distributorInvoiceList.length > 0 ? `(${distributorInvoiceList.length})` : ''}
		{/if}
	</button>
	<!-- Status Messages -->
	{#if exportStatus}
		<div
			class={`flex items-center rounded-md px-3 py-1 text-sm ${
				exportStatus === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
			}`}
		>
			{#if exportStatus === 'success'}
				<CheckCircle size={16} class="mr-1.5" />
			{:else}
				<AlertTriangle size={16} class="mr-1.5" />
			{/if}
			{exportMessage}
		</div>
	{/if}
</div>
