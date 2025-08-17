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

	export let selectedPrimaryOrderIds = [];
	export let primaryOrders = [];
	export let isPrimaryOrdersLoading = false;
	export let disabled = false;

	// Local state
	let isExporting = false;
	let exportStatus = null; // 'success', 'error', or null
	let exportMessage = '';

	const dispatch = createEventDispatcher();

	// Reset export status after a delay
	function resetExportStatus() {
		setTimeout(() => {
			exportStatus = null;
			exportMessage = '';
		}, 3000);
	}

	// Get button styles based on state
	function getButtonClass(type) {
		const baseClass =
			'flex items-center rounded-lg px-4 py-2 text-sm font-medium text-white transition-all';
		const primaryClass = `${baseClass} ${type === 'primary' ? 'bg-green-600 hover:bg-green-700' : 'bg-indigo-600 hover:bg-indigo-700'}`;
		return `${primaryClass} disabled:cursor-not-allowed disabled:opacity-50`;
	}

	// Format date for display
	function formatDate(dateString) {
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}

	// Format date for Excel (more detailed)
	function formatDateForExcel(dateString) {
		const date = new Date(dateString);
		return date.toLocaleString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	// Transform primary order data for Excel export
	function transformPrimaryOrderData(orders) {
		return orders.map((order) => {
			// Extract user hierarchy information
			const userHierarchy =
				order.userPath?.reduce((acc, user) => {
					acc[user.role] = `${user.username} (${user.email})`;
					return acc;
				}, {}) || {};

			// Extract product attributes
			const attributes =
				order.product?.attributes?.reduce((acc, attr) => {
					acc[`${attr.name} (${attr.unit})`] = attr.value;
					return acc;
				}, {}) || {};

			return {
				'Order ID': order._id,
				'Order Date': formatDateForExcel(order.orderDate),
				Status: order.status,
				Distributor: order.distInfo.username,
				'Distributor Email': order.distInfo.email,
				'Product Name': order.product?.name || 'N/A',
				'Product SKU': order.product?.sku || 'N/A',
				Brand: order.product?.brand || 'N/A',
				'Sub Brand': order.product?.subBrand || 'N/A',
				MRP: order.product?.mrp || 0,
				RLP: order.product?.rlp || 0,
				'Chargeable Quantity': order.chargeableQuantity,
				'Total Weight (g)': order.attributeTotals?.Weight || 0,
				'Total Weight (kg)': order.attributeTotals?.['Weight(kg)'] || 0,
				NSM: userHierarchy.NSM || 'N/A',
				RSM: userHierarchy.RSM || 'N/A',
				ASM: userHierarchy.ASM || 'N/A',
				STL: userHierarchy.STL || 'N/A',
				...attributes
			};
		});
	}

	// Create and download Excel file
	function downloadExcel(data, filename) {
		try {
			// Create workbook and worksheet
			const wb = XLSX.utils.book_new();
			const ws = XLSX.utils.json_to_sheet(data);

			// Set column widths for better readability
			const columnWidths = [
				{ wch: 25 }, // Order ID
				{ wch: 20 }, // Order Date
				{ wch: 12 }, // Status
				{ wch: 20 }, // Distributor
				{ wch: 25 }, // Distributor Email
				{ wch: 30 }, // Product Name
				{ wch: 15 }, // Product SKU
				{ wch: 20 }, // Brand
				{ wch: 20 }, // Sub Brand
				{ wch: 8 }, // MRP
				{ wch: 8 }, // RLP
				{ wch: 15 }, // Chargeable Quantity
				{ wch: 15 }, // Total Weight (g)
				{ wch: 15 }, // Total Weight (kg)
				{ wch: 30 }, // NSM
				{ wch: 30 }, // RSM
				{ wch: 30 }, // ASM
				{ wch: 30 } // STL
			];

			ws['!cols'] = columnWidths;

			// Style the header row
			const range = XLSX.utils.decode_range(ws['!ref']);
			for (let col = range.s.c; col <= range.e.c; col++) {
				const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
				if (!ws[cellAddress]) continue;

				ws[cellAddress].s = {
					font: { bold: true, color: { rgb: 'FFFFFF' } },
					fill: { fgColor: { rgb: '366092' } },
					alignment: { horizontal: 'center', vertical: 'center' }
				};
			}

			// Add worksheet to workbook
			XLSX.utils.book_append_sheet(wb, ws, 'Primary Orders');

			// Generate and download file
			XLSX.writeFile(wb, filename);

			exportStatus = 'success';
			exportMessage = `Successfully exported ${data.length} primary order(s)`;
			resetExportStatus();
		} catch (error) {
			console.error('Export error:', error);
			exportStatus = 'error';
			exportMessage = 'Failed to export primary orders. Please try again.';
			resetExportStatus();
		}
	}

	// Export function for a single Primary Order record
	async function exportSinglePrimaryOrderRecord(primaryOrderId) {
		if (!primaryOrderId) return;

		isExporting = true;
		try {
			const orderToExport = primaryOrders.find((order) => order._id === primaryOrderId);
			if (!orderToExport) {
				throw new Error('Primary order not found');
			}

			const transformedData = transformPrimaryOrderData([orderToExport]);
			const filename = `primary-order-${orderToExport.product?.sku || 'unknown'}-${formatDate(orderToExport.orderDate)}.xlsx`;

			downloadExcel(transformedData, filename);

			dispatch('exportComplete', {
				type: 'single',
				orderId: primaryOrderId,
				success: true
			});
		} catch (error) {
			console.error('Single export error:', error);
			exportStatus = 'error';
			exportMessage = 'Failed to export primary order. Please try again.';
			resetExportStatus();

			dispatch('exportComplete', {
				type: 'single',
				orderId: primaryOrderId,
				success: false,
				error: error.message
			});
		} finally {
			isExporting = false;
		}
	}

	// Export function for multiple Primary Order records
	async function exportMultiplePrimaryOrderRecords(primaryOrderIds) {
		if (!primaryOrderIds || primaryOrderIds.length === 0) return;

		isExporting = true;
		try {
			const ordersToExport = primaryOrders.filter((order) => primaryOrderIds.includes(order._id));

			if (ordersToExport.length === 0) {
				throw new Error('No primary orders found for export');
			}

			const transformedData = transformPrimaryOrderData(ordersToExport);
			const filename = `primary-orders-selected-${ordersToExport.length}-${new Date().toISOString().split('T')[0]}.xlsx`;

			downloadExcel(transformedData, filename);

			dispatch('exportComplete', {
				type: 'multiple',
				orderIds: primaryOrderIds,
				count: ordersToExport.length,
				success: true
			});
		} catch (error) {
			console.error('Multiple export error:', error);
			exportStatus = 'error';
			exportMessage = 'Failed to export primary orders. Please try again.';
			resetExportStatus();

			dispatch('exportComplete', {
				type: 'multiple',
				orderIds: primaryOrderIds,
				success: false,
				error: error.message
			});
		} finally {
			isExporting = false;
		}
	}

	// Export all Primary Order records
	async function exportAllPrimaryOrderRecords() {
		if (!primaryOrders || primaryOrders.length === 0) return;

		isExporting = true;
		try {
			const transformedData = transformPrimaryOrderData(primaryOrders);
			const filename = `primary-orders-all-${primaryOrders.length}-${new Date().toISOString().split('T')[0]}.xlsx`;

			downloadExcel(transformedData, filename);

			dispatch('exportComplete', {
				type: 'all',
				count: primaryOrders.length,
				success: true
			});
		} catch (error) {
			console.error('All export error:', error);
			exportStatus = 'error';
			exportMessage = 'Failed to export all primary orders. Please try again.';
			resetExportStatus();

			dispatch('exportComplete', {
				type: 'all',
				success: false,
				error: error.message
			});
		} finally {
			isExporting = false;
		}
	}
</script>

<div class="flex flex-wrap items-center gap-3">
	<!-- Export Single Primary Order -->
	{#if selectedPrimaryOrderIds.length === 1}
		<button
			on:click={() => exportSinglePrimaryOrderRecord(selectedPrimaryOrderIds[0])}
			disabled={disabled || isPrimaryOrdersLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export Primary Order
			{/if}
		</button>

		<!-- Export Selected Primary Orders -->
	{:else if selectedPrimaryOrderIds.length > 1}
		<button
			on:click={() => exportMultiplePrimaryOrderRecords(selectedPrimaryOrderIds)}
			disabled={disabled || isPrimaryOrdersLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export {selectedPrimaryOrderIds.length} Primary Orders
			{/if}
		</button>
	{/if}

	<!-- Export All Primary Orders -->
	<button
		on:click={exportAllPrimaryOrderRecords}
		disabled={disabled || isPrimaryOrdersLoading || primaryOrders.length === 0 || isExporting}
		class={getButtonClass('secondary')}
	>
		{#if isExporting}
			<Loader size={16} class="mr-2 animate-spin" />
			Exporting All...
		{:else}
			<FileSpreadsheet size={16} class="mr-2" />
			Export All {primaryOrders.length > 0 ? `(${primaryOrders.length})` : ''}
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
