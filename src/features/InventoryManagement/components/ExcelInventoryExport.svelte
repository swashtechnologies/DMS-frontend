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

	export let selectedInventoryIds = [];
	export let inventoryList = [];
	export let isInventoryLoading = false;
	export let disabled = false;

	const dispatch = createEventDispatcher();
	let isExporting = false;
	let exportStatus = '';
	let exportMessage = '';

	// Helper function for button classes
	function getButtonClass(type) {
		const baseClass =
			'flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition-colors';
		const disabledClass = 'opacity-50 cursor-not-allowed';

		if (disabled || isInventoryLoading || isExporting) {
			return `${baseClass} ${disabledClass} bg-gray-100 text-gray-500`;
		}

		if (type === 'primary') {
			return `${baseClass} bg-blue-600 text-white hover:bg-blue-700`;
		} else {
			return `${baseClass} bg-gray-200 text-gray-800 hover:bg-gray-300`;
		}
	}

	// Format date to readable string
	function formatDate(dateString) {
		if (!dateString) return '';
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}

	// Generate excel worksheet from inventory data
	function generateWorksheet(inventoryData) {
		// Get all unique roles in the distributor path across all items
		const allRoles = new Set();
		inventoryData.forEach((item) => {
			if (item.distributorPath && Array.isArray(item.distributorPath)) {
				item.distributorPath.forEach((path) => {
					if (path && path.role) {
						allRoles.add(path.role);
					}
				});
			}
		});

		// Convert to array and sort roles hierarchically (assuming a common hierarchy)
		const roleOrder = {
			NSM: 1,
			RSM: 2,
			ASM: 3,
			STL: 4,
			DIST: 5
		};

		const sortedRoles = Array.from(allRoles).sort((a, b) => {
			return (roleOrder[a] || 99) - (roleOrder[b] || 99);
		});

		// Define headers based on the structure of your inventory data
		const headers = [
			'Batch No.',
			'Product Name',
			'Brand',
			'MRP',
			'RLP',
			'SKU',
			'Manufactured Date',
			'Expiry Date',
			'Current Stock',
			'Reserved Stock',
			'Reorder Level',
			'Supplier',
			'Supplier Contact',
			'Distributor',
			...sortedRoles, // Add each role as a column header
			'Tenant'
		];

		// Process inventory data
		const rows = inventoryData.map((item) => {
		

			// Create a map of role -> username for easy lookup
			const roleToUsername = {};
			if (item.distributorPath && Array.isArray(item.distributorPath)) {
				item.distributorPath.forEach((path) => {
					if (path && path.role && path.username) {
						roleToUsername[path.role] = path.username;
					}
				});
			}

			// Create the base row
			const baseRow = [
				item.batch || '',
				item.product?.name || '',
				item.product?.brand || '',
				item.product?.mrp || 0,
				item.product?.rlp || 0,
				item.product?.sku || '',
				formatDate(item.manufacturedDate),
				formatDate(item.expiryDate),
				item.currentStock || 0,
				item.reservedStock || 0,
				item.reorderLevel || 0,
				item.supplier?.name || '',
				item.supplier?.phoneNumber || '',
				item.distributor?.username || ''
			];

			// Add each role's username to the row
			sortedRoles.forEach((role) => {
				baseRow.push(roleToUsername[role] || '');
			});

			// Add tenant at the end
			baseRow.push(item.tenant?.name || '');

			return baseRow;
		});

		// Create worksheet with headers
		const wsData = [headers, ...rows];
		const ws = XLSX.utils.aoa_to_sheet(wsData);

		// Set column widths
		const colWidths = [
			{ wch: 12 }, // Batch No
			{ wch: 25 }, // Product Name
			{ wch: 20 }, // Brand
			{ wch: 10 }, // MRP
			{ wch: 10 }, // RLP
			{ wch: 15 }, // SKU
			{ wch: 15 }, // Manufactured Date
			{ wch: 15 }, // Expiry Date
			{ wch: 12 }, // Current Stock
			{ wch: 12 }, // Reserved Stock
			{ wch: 12 }, // Reorder Level
			{ wch: 20 }, // Supplier
			{ wch: 15 }, // Supplier Contact
			{ wch: 20 } // Distributor
		];

		// Add column widths for each role
		sortedRoles.forEach(() => {
			colWidths.push({ wch: 20 }); // Width for each role column
		});

		// Add tenant column width
		colWidths.push({ wch: 15 }); // Tenant

		ws['!cols'] = colWidths;

		// Style the header row
		for (let i = 0; i < headers.length; i++) {
			const cellRef = XLSX.utils.encode_cell({ r: 0, c: i });
			if (!ws[cellRef]) ws[cellRef] = {};
			ws[cellRef].s = {
				font: { bold: true },
				fill: { fgColor: { rgb: 'EEEEEE' } }
			};
		}

		return ws;
	}

	// Export a single inventory record
	async function exportSingleInventoryRecord(inventoryId) {
		try {
			isExporting = true;

			const inventoryRecord = inventoryList.find((item) => item._id === inventoryId);
			if (!inventoryRecord) {
				throw new Error('Inventory record not found');
			}

			const ws = generateWorksheet([inventoryRecord]);
			const wb = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, 'Inventory Record');

			// Generate filename
			const productName = inventoryRecord.product?.name || 'Unknown';
			const batchNo = inventoryRecord.batch || 'No-Batch';
			const filename = `Inventory_${productName.replace(/\s+/g, '_')}_${batchNo}.xlsx`;

			// Write and download the file
			XLSX.writeFile(wb, filename);

			exportStatus = 'success';
			exportMessage = 'Export successful!';

			setTimeout(() => {
				exportStatus = '';
				exportMessage = '';
			}, 3000);

			dispatch('export', { success: true, count: 1 });
		} catch (error) {
			console.error('Export failed:', error);
			exportStatus = 'error';
			exportMessage = 'Export failed: ' + error.message;
			dispatch('export', { success: false, error: error.message });
		} finally {
			isExporting = false;
		}
	}

	// Export multiple inventory records
	async function exportMultipleInventoryRecords(inventoryIds) {
		try {
			isExporting = true;

			const selectedRecords = inventoryList.filter((item) => inventoryIds.includes(item._id));
			if (selectedRecords.length === 0) {
				throw new Error('No inventory records found');
			}

			const ws = generateWorksheet(selectedRecords);
			const wb = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, 'Inventory Records');

			// Generate filename
			const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
			const filename = `Inventory_Export_${selectedRecords.length}_Items_${timestamp}.xlsx`;

			// Write and download the file
			XLSX.writeFile(wb, filename);

			exportStatus = 'success';
			exportMessage = `Exported ${selectedRecords.length} records!`;

			setTimeout(() => {
				exportStatus = '';
				exportMessage = '';
			}, 3000);

			dispatch('export', { success: true, count: selectedRecords.length });
		} catch (error) {
			console.error('Export failed:', error);
			exportStatus = 'error';
			exportMessage = 'Export failed: ' + error.message;
			dispatch('export', { success: false, error: error.message });
		} finally {
			isExporting = false;
		}
	}

	// Export all inventory records
	async function exportAllInventoryRecords() {
		try {
			isExporting = true;

			if (inventoryList.length === 0) {
				throw new Error('No inventory records available');
			}

			const ws = generateWorksheet(inventoryList);
			const wb = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, 'All Inventory');

			// Generate filename
			const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
			const filename = `Complete_Inventory_Export_${timestamp}.xlsx`;

			// Write and download the file
			XLSX.writeFile(wb, filename);

			exportStatus = 'success';
			exportMessage = `Exported all ${inventoryList.length} records!`;

			setTimeout(() => {
				exportStatus = '';
				exportMessage = '';
			}, 3000);

			dispatch('export', { success: true, count: inventoryList.length });
		} catch (error) {
			console.error('Export failed:', error);
			exportStatus = 'error';
			exportMessage = 'Export failed: ' + error.message;
			dispatch('export', { success: false, error: error.message });
		} finally {
			isExporting = false;
		}
	}
</script>

<div class="flex flex-wrap items-center gap-3">
	<!-- Export Single Inventory Record -->
	{#if selectedInventoryIds.length === 1}
		<button
			on:click={() => exportSingleInventoryRecord(selectedInventoryIds[0])}
			disabled={disabled || isInventoryLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export Inventory Record
			{/if}
		</button>
		<!-- Export Selected Inventory Records -->
	{:else if selectedInventoryIds.length > 1}
		<button
			on:click={() => exportMultipleInventoryRecords(selectedInventoryIds)}
			disabled={disabled || isInventoryLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export {selectedInventoryIds.length} Inventory Records
			{/if}
		</button>
	{/if}

	<!-- Export All Inventory Records -->
	<button
		on:click={exportAllInventoryRecords}
		disabled={disabled || isInventoryLoading || inventoryList.length === 0 || isExporting}
		class={getButtonClass('secondary')}
	>
		{#if isExporting}
			<Loader size={16} class="mr-2 animate-spin" />
			Exporting All...
		{:else}
			<FileSpreadsheet size={16} class="mr-2" />
			Export All {inventoryList.length > 0 ? `(${inventoryList.length})` : ''}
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
