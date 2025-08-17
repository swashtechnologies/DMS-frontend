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

	export let selectedDistributorReturnIds = [];
	export let distributorReturnList = [];
	export let isDistributorReturnLoading = false;
	export let disabled = false;

	const dispatch = createEventDispatcher();
	let isExporting = false;
	let exportStatus = '';
	let exportMessage = '';

	// Helper function for button classes
	const getButtonClass = (type) => {
		const baseClasses =
			'inline-flex items-center rounded-md px-4 py-2 text-sm font-medium shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2';

		if (disabled || isDistributorReturnLoading || isExporting) {
			return `${baseClasses} bg-gray-100 text-gray-400 cursor-not-allowed`;
		}

		if (type === 'primary') {
			return `${baseClasses} bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800`;
		} else {
			return `${baseClasses} bg-white text-blue-700 border border-blue-300 hover:bg-blue-50`;
		}
	};

	// Format date helper
	const formatDate = (dateString) => {
		if (!dateString) return '';
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	};

	// Format currency helper
	const formatCurrency = (amount) => {
		return `₹${(amount || 0).toFixed(2)}`;
	};

	// Set column width for better readability
	const setColumnWidths = (worksheet) => {
		// Set appropriate column widths
		const columnWidths = [
			{ wch: 25 }, // A - Product/Field names
			{ wch: 20 }, // B - SKU/Values
			{ wch: 15 }, // C - Batch/etc
			{ wch: 18 }, // D - Manufactured dates
			{ wch: 18 }, // E - Expiry dates
			{ wch: 12 }, // F - Prices
			{ wch: 10 }, // G - Quantities
			{ wch: 15 }, // H - Totals
			{ wch: 18 }, // I - Additional info
			{ wch: 18 } // J - Additional info
		];

		worksheet['!cols'] = columnWidths;
	};

	// Apply basic styling to workbook
	const applyStyles = (wb) => {
		// This is a simplified version since XLSX styling is limited
		Object.keys(wb.Sheets).forEach((sheetName) => {
			const sheet = wb.Sheets[sheetName];
			// Apply bold to headers and section titles
			// In a real implementation, you would use a more sophisticated
			// styling approach, possibly with a library that supports more Excel features
		});

		return wb;
	};

	// Download workbook
	const downloadWorkbook = (wb, filename) => {
		XLSX.writeFile(wb, filename);
	};

	const getDistributorPathInfo = (distributorPaths) => {
		if (!Array.isArray(distributorPaths) || distributorPaths.length === 0) return {};

		const roleToUsernameMap = {};
		for (const path of distributorPaths) {
			if (path?.role && path?.username) {
				roleToUsernameMap[path.role] = path.username;
			}
		}
		return roleToUsernameMap;
	};

	// Create sheet from distributor return data
	const createDistributorReturnWorksheet = (distributorReturn) => {
		// Main information sheet
		const mainInfoData = [
			['DISTRIBUTOR RETURN DETAILS'],
			[''],
			['Return ID', distributorReturn._id || ''],
			['Return Type', distributorReturn.returnType?.replace('_', ' ') || ''],
			['Status', distributorReturn.status || ''],
			['Return Reason', distributorReturn.returnReason || ''],
			['Return Date', formatDate(distributorReturn.purchaseReturnDate)],
			['Total Amount', formatCurrency(distributorReturn.totalAmount)],
			['Notes', distributorReturn.notes || ''],
			['Created At', formatDate(distributorReturn.createdAt)],
			['Updated At', formatDate(distributorReturn.updatedAt)],
			['']
		];

		// Distributor information
		if (distributorReturn.distributor) {
			mainInfoData.push(
				['DISTRIBUTOR INFORMATION'],
				[''],
				['Business Name', distributorReturn.distributor.businessName || ''],
				['Username', distributorReturn.distributor.username || ''],
				['Email', distributorReturn.distributor.email || ''],
				['Phone Number', distributorReturn.distributor.phoneNumber || ''],
				['']
			);
		}

		// Supplier information
		if (distributorReturn.supplier && distributorReturn.supplier.length > 0) {
			mainInfoData.push(
				['SUPPLIER INFORMATION'],
				[''],
				['Name', distributorReturn.supplier[0].name || ''],
				['Email', distributorReturn.supplier[0].email || ''],
				['Phone Number', distributorReturn.supplier[0].phoneNumber || ''],
				['']
			);
		}

		// Tenant information
		if (distributorReturn.tenant && distributorReturn.tenant.length > 0) {
			mainInfoData.push(
				['TENANT INFORMATION'],
				[''],
				['Name', distributorReturn.tenant[0].name || ''],
				['']
			);
		}

		// Distributor Path information
		if (distributorReturn.distributorPath && distributorReturn.distributorPath.length > 0) {
			mainInfoData.push(['DISTRIBUTOR PATH INFORMATION'], ['']);
			mainInfoData.push(['Role', 'Username', 'Email', 'Phone Number']);

			distributorReturn.distributorPath.forEach((path) => {
				mainInfoData.push([
					path.role || '',
					path.username || '',
					path.email || '',
					path.phoneNumber || ''
				]);
			});

			mainInfoData.push(['']);
		}

		// Create items sheet data
		const itemsHeaders = [
			'Product Name',
			'SKU',
			'Batch',
			'Manufactured Date',
			'Expiry Date',
			'Price',
			'Quantity',
			'Total Amount'
		];

		const itemsData = [itemsHeaders];

		if (distributorReturn.purchaseReturnItems && distributorReturn.purchaseReturnItems.length > 0) {
			distributorReturn.purchaseReturnItems.forEach((item) => {
				itemsData.push([
					item.productSnapshot?.name || '',
					item.productSnapshot?.sku || '',
					item.batch || '',
					formatDate(item.manufacturedDate),
					formatDate(item.expiryDate),
					formatCurrency(item.price),
					item.quantity?.toString() || '0',
					formatCurrency(item.totalItemAmount)
				]);
			});
		}

		// Create workbook with multiple sheets
		const wb = XLSX.utils.book_new();

		// Main info sheet
		const mainWs = XLSX.utils.aoa_to_sheet(mainInfoData);
		setColumnWidths(mainWs);
		XLSX.utils.book_append_sheet(wb, mainWs, 'Return Info');

		// Items sheet
		const itemsWs = XLSX.utils.aoa_to_sheet(itemsData);
		setColumnWidths(itemsWs);
		XLSX.utils.book_append_sheet(wb, itemsWs, 'Return Items');

		// Apply styling to headers
		applyStyles(wb);

		return wb;
	};

	// Create workbook for multiple distributor returns
	const createMultipleDistributorReturnsWorkbook = (distributorReturns) => {
		const wb = XLSX.utils.book_new();

		// Summary sheet with enhanced information including distributor path
		const summaryHeaders = [
			'Return ID',
			'Return Type',
			'Status',
			'Return Reason',
			'Return Date',
			'Total Amount',
			'Distributor',
			'Supplier',
			'NSM',
			'RSM',
			'ASM',
			'STL',
			'Created At'
		];

		const summaryData = [summaryHeaders];

		distributorReturns.forEach((dr) => {
			const distributorPathInfo = getDistributorPathInfo(dr.distributorPath);
			console.log(distributorPathInfo);
			summaryData.push([
				dr._id || '',
				dr.returnType?.replace('_', ' ') || '',
				dr.status || '',
				dr.returnReason || '',
				formatDate(dr.purchaseReturnDate),
				formatCurrency(dr.totalAmount),
				dr.distributor?.businessName || '',
				dr.supplier && dr.supplier.length > 0 ? dr.supplier[0].name : '',
				distributorPathInfo.NSM || '',
				distributorPathInfo.RSM || '',
				distributorPathInfo.ASM || '',
				distributorPathInfo.STL || '',
				formatDate(dr.createdAt)
			]);
		});

		const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
		setColumnWidths(summaryWs);
		XLSX.utils.book_append_sheet(wb, summaryWs, 'Returns Summary');

		// All items in a consolidated sheet
		const allItemsHeaders = [
			'Return ID',
			'Return Type',
			'Status',
			'Distributor',
			'Product Name',
			'SKU',
			'Batch',
			'Manufactured Date',
			'Expiry Date',
			'Price',
			'Quantity',
			'Total Item Amount'
		];

		const allItemsData = [allItemsHeaders];

		distributorReturns.forEach((dr) => {
			if (dr.purchaseReturnItems && dr.purchaseReturnItems.length > 0) {
				dr.purchaseReturnItems.forEach((item) => {
					allItemsData.push([
						dr._id || '',
						dr.returnType?.replace('_', ' ') || '',
						dr.status || '',
						dr.distributor?.businessName || '',
						item.productSnapshot?.name || '',
						item.productSnapshot?.sku || '',
						item.batch || '',
						formatDate(item.manufacturedDate),
						formatDate(item.expiryDate),
						formatCurrency(item.price),
						item.quantity?.toString() || '0',
						formatCurrency(item.totalItemAmount)
					]);
				});
			}
		});

		const allItemsWs = XLSX.utils.aoa_to_sheet(allItemsData);
		setColumnWidths(allItemsWs);
		XLSX.utils.book_append_sheet(wb, allItemsWs, 'All Return Items');

		// Apply styling to headers
		applyStyles(wb);

		return wb;
	};

	// Export functions with common error handling
	const performExport = async (exportFunction, args) => {
		try {
			isExporting = true;
			exportStatus = '';
			exportMessage = '';

			const result = await exportFunction(args);

			// Update status
			exportStatus = 'success';
			exportMessage = result.message;

			// Notify parent component
			dispatch('export', { success: true, count: result.count });
		} catch (error) {
			console.error('Export error:', error);
			exportStatus = 'error';
			exportMessage = `Export failed: ${error.message}`;

			// Notify parent component
			dispatch('export', { success: false, error: error.message });
		} finally {
			isExporting = false;

			// Auto-clear status after 5 seconds
			setTimeout(() => {
				exportStatus = '';
				exportMessage = '';
			}, 5000);
		}
	};

	// Export single distributor return
	const exportSingleDistributorReturnRecord = async (returnId) => {
		// Find the distributor return in the list
		const distributorReturn = distributorReturnList.find((dr) => dr._id === returnId);

		if (!distributorReturn) {
			throw new Error('Distributor return not found');
		}

		// Create the workbook
		const wb = createDistributorReturnWorksheet(distributorReturn);

		// Generate filename
		const filename = `Distributor_Return_${distributorReturn._id.substring(0, 8)}_${new Date().toISOString().split('T')[0]}.xlsx`;

		// Download the file
		downloadWorkbook(wb, filename);

		return { message: 'Export completed', count: 1 };
	};

	// Export multiple distributor returns
	const exportMultipleDistributorReturnRecords = async (returnIds) => {
		// Find all distributor returns in the list
		const selectedReturns = distributorReturnList.filter((dr) => returnIds.includes(dr._id));

		if (selectedReturns.length === 0) {
			throw new Error('No distributor returns found');
		}

		// Create the workbook
		const wb = createMultipleDistributorReturnsWorkbook(selectedReturns);

		// Generate filename
		const filename = `Multiple_Distributor_Returns_${new Date().toISOString().split('T')[0]}.xlsx`;

		// Download the file
		downloadWorkbook(wb, filename);

		return { message: `Exported ${selectedReturns.length} returns`, count: selectedReturns.length };
	};

	// Export all distributor returns
	const exportAllDistributorReturnRecords = async () => {
		if (distributorReturnList.length === 0) {
			throw new Error('No distributor returns to export');
		}

		// Create the workbook
		const wb = createMultipleDistributorReturnsWorkbook(distributorReturnList);

		// Generate filename
		const filename = `All_Distributor_Returns_${new Date().toISOString().split('T')[0]}.xlsx`;

		// Download the file
		downloadWorkbook(wb, filename);

		return {
			message: `Exported all ${distributorReturnList.length} returns`,
			count: distributorReturnList.length
		};
	};

	// Event handlers with common error handling wrapper
	const handleExportSingle = () =>
		performExport(exportSingleDistributorReturnRecord, selectedDistributorReturnIds[0]);

	const handleExportMultiple = () =>
		performExport(exportMultipleDistributorReturnRecords, selectedDistributorReturnIds);

	const handleExportAll = () => performExport(exportAllDistributorReturnRecords);
</script>

<div class="flex flex-wrap items-center gap-3">
	<!-- Export Single Distributor Return -->
	{#if selectedDistributorReturnIds.length === 1}
		<button
			on:click={handleExportSingle}
			disabled={disabled || isDistributorReturnLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export Distributor Return
			{/if}
		</button>
		<!-- Export Selected Distributor Returns -->
	{:else if selectedDistributorReturnIds.length > 1}
		<button
			on:click={handleExportMultiple}
			disabled={disabled || isDistributorReturnLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export {selectedDistributorReturnIds.length} Distributor Returns
			{/if}
		</button>
	{/if}
	<!-- Export All Distributor Returns -->
	<button
		on:click={handleExportAll}
		disabled={disabled ||
			isDistributorReturnLoading ||
			distributorReturnList.length === 0 ||
			isExporting}
		class={getButtonClass('secondary')}
	>
		{#if isExporting}
			<Loader size={16} class="mr-2 animate-spin" />
			Exporting All...
		{:else}
			<FileSpreadsheet size={16} class="mr-2" />
			Export All {distributorReturnList.length > 0 ? `(${distributorReturnList.length})` : ''}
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
