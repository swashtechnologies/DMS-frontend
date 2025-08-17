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
	import createAssetUrl from '$lib/createAssetUrl';
	import * as XLSX from 'xlsx';

	export let selectedOutletIds = [];
	export let OutletList = [];
	export let isOutletLoading = false;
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

	// Function to prepare outlet data for export based on new data structure
	function prepareOutletData(outlet) {
		console.log('Preparing Outlet data ', outlet);

		// Create a map for route path elements for easy individual column access
		const routePathMap = {};
		if (outlet.routePath && Array.isArray(outlet.routePath)) {
			outlet.routePath.forEach((path) => {
				routePathMap[path.level] = path.name;
			});
		}

		// Create a map for DSE path elements for easy individual column access
		const dsePathMap = {};
		if (outlet.dsePath && Array.isArray(outlet.dsePath)) {
			outlet.dsePath.forEach((dse) => {
				dsePathMap[dse.role] = dse.username;
			});
		}

		// Create proper image URL if storePicture is present
		const storePictureUrl = outlet.storePicture ? createAssetUrl(outlet.storePicture) : '';

		// Get location data if available
		const latitude = outlet.location?.latitude || '';
		const longitude = outlet.location?.longitude || '';
		const locationCoordinates = latitude && longitude ? `${latitude}, ${longitude}` : '';

		// Create a flattened object for export with individual path columns
		return {
			'Outlet ID': outlet._id || '',
			Name: outlet.name || 'Unnamed Outlet',
			'Owner Name': outlet.ownerName || '',
			Channel: outlet.channel || '',
			Category: outlet.category || '',
			'Phone Number': outlet.phoneNumber || '',
			Email: outlet.email || '',
			'Document Type': outlet.documentType || '',
			'Is Wholesale Managed': outlet.isWholesaleManaged ? 'Yes' : 'No',
			'Location Coordinates': locationCoordinates,
			'Store Picture URL': storePictureUrl,
			'Route Name': outlet.route?.name || '',
			'Route ID': outlet.route?._id || '',
			// Route path individual columns
			COUNTRY: routePathMap['COUNTRY'] || '',
			PROVINCE: routePathMap['PROVINCE'] || '',
			TOWN: routePathMap['TOWN'] || '',
			TOWN_AREA: routePathMap['TOWN_AREA'] || '',
			// DSE path individual columns
			NSM: dsePathMap['NSM'] || '',
			RSM: dsePathMap['RSM'] || '',
			ASM: dsePathMap['ASM'] || '',
			STL: dsePathMap['STL'] || '',
			DIST: dsePathMap['DIST'] || '',
			// DSE information
			'DSE ID': outlet.dse?._id || '',
			'DSE Name': outlet.dse?.username || '',
			'DSE Role': outlet.dse?.role || '',
			'Created At': outlet.createdAt ? new Date(outlet.createdAt).toLocaleString() : '',
			Active: outlet.active ? 'Yes' : 'No',
			'Tenant ID': outlet.tenantId || ''
		};
	}

	// Function to export data to Excel
	async function exportToExcel(data, filename) {
		try {
			isExporting = true;

			// Create a worksheet
			const ws = XLSX.utils.json_to_sheet(data);

			// Set column widths for better spacing
			const columnWidths = [
				{ wch: 24 }, // Outlet ID
				{ wch: 20 }, // Name
				{ wch: 20 }, // Owner Name
				{ wch: 15 }, // Channel
				{ wch: 15 }, // Category
				{ wch: 15 }, // Phone Number
				{ wch: 25 }, // Email
				{ wch: 15 }, // Document Type
				{ wch: 15 }, // Is Wholesale Managed
				{ wch: 25 }, // Location Coordinates
				{ wch: 30 }, // Store Picture URL
				{ wch: 20 }, // Route Name
				{ wch: 24 }, // Route ID
				{ wch: 20 }, // COUNTRY
				{ wch: 20 }, // PROVINCE
				{ wch: 20 }, // TOWN
				{ wch: 20 }, // TOWN_AREA
				{ wch: 20 }, // NSM
				{ wch: 20 }, // RSM
				{ wch: 20 }, // ASM
				{ wch: 20 }, // STL
				{ wch: 20 }, // DIST
				{ wch: 24 }, // DSE ID
				{ wch: 20 }, // DSE Name
				{ wch: 15 }, // DSE Role
				{ wch: 20 }, // Created At
				{ wch: 10 }, // Active
				{ wch: 24 } // Tenant ID
			];

			// Apply column widths
			ws['!cols'] = columnWidths;

			// Style the header row
			const headerRange = XLSX.utils.decode_range(ws['!ref']);
			for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
				const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
				if (!ws[cellAddress]) continue;

				ws[cellAddress].s = {
					font: { bold: true, color: { rgb: 'FFFFFF' } },
					fill: { fgColor: { rgb: '4F46E5' } }, // Indigo color
					alignment: { horizontal: 'center', vertical: 'center' }
				};
			}

			// Create workbook and add the worksheet
			const wb = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, 'Outlets');

			// Generate the Excel file and trigger download
			XLSX.writeFile(wb, `${filename}.xlsx`);

			// Update status and dispatch success event
			exportStatus = 'success';
			exportMessage = `Successfully exported ${data.length} outlet${data.length > 1 ? 's' : ''}`;
			dispatch('export-success', { message: exportMessage });
			resetExportStatus();
		} catch (error) {
			console.error('Export failed:', error);
			exportStatus = 'error';
			exportMessage = 'Failed to export data: ' + (error.message || 'Unknown error');
			dispatch('export-error', { message: exportMessage, error });
			resetExportStatus();
		} finally {
			isExporting = false;
		}
	}

	// Export all outlet records
	async function exportAllOutletRecords() {
		if (OutletList.length === 0) {
			exportStatus = 'error';
			exportMessage = 'No outlets available to export';
			dispatch('export-error', { message: exportMessage });
			resetExportStatus();
			return;
		}

		const data = OutletList.map((outlet) => prepareOutletData(outlet));
		await exportToExcel(data, `All_Outlet_Records_${new Date().toISOString().slice(0, 10)}`);
	}

	// Export a single outlet record
	async function exportSingleOutletRecord(outletId) {
		const outlet = OutletList.find((o) => o._id === outletId);
		if (!outlet) {
			exportStatus = 'error';
			exportMessage = 'Outlet not found';
			dispatch('export-error', { message: exportMessage });
			resetExportStatus();
			return;
		}

		const data = [prepareOutletData(outlet)];
		const safeFilename = outlet.name
			? outlet.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()
			: 'outlet';
		await exportToExcel(data, `Outlet_${safeFilename}`);
	}

	// Export multiple outlet records
	async function exportMultipleOutletRecords(outletIds) {
		const outlets = OutletList.filter((o) => outletIds.includes(o._id));
		if (outlets.length === 0) {
			exportStatus = 'error';
			exportMessage = 'No outlets found with the selected IDs';
			dispatch('export-error', { message: exportMessage });
			resetExportStatus();
			return;
		}

		const data = outlets.map((outlet) => prepareOutletData(outlet));
		await exportToExcel(data, `Selected_Outlets_${new Date().toISOString().slice(0, 10)}`);
	}

	// Get button styles based on state
	function getButtonClass(type) {
		const baseClass =
			'flex items-center rounded-lg px-4 py-2 text-sm font-medium text-white transition-all';
		const primaryClass = `${baseClass} ${type === 'primary' ? 'bg-green-600 hover:bg-green-700' : 'bg-indigo-600 hover:bg-indigo-700'}`;
		return `${primaryClass} disabled:cursor-not-allowed disabled:opacity-50`;
	}
</script>

<div class="flex flex-wrap items-center gap-3">
	<!-- Export Single Order -->
	{#if selectedOutletIds.length === 1}
		<button
			on:click={() => exportSingleOutletRecord(selectedOutletIds[0])}
			disabled={disabled || isOutletLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export Outlet Record
			{/if}
		</button>
		<!-- Export Selected Outlets -->
	{:else if selectedOutletIds.length > 1}
		<button
			on:click={() => exportMultipleOutletRecords(selectedOutletIds)}
			disabled={disabled || isOutletLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export {selectedOutletIds.length} Outlet Records
			{/if}
		</button>
	{/if}

	<!-- Export All Orders -->
	<button
		on:click={exportAllOutletRecords}
		disabled={disabled || isOutletLoading || OutletList.length === 0 || isExporting}
		class={getButtonClass('secondary')}
	>
		{#if isExporting}
			<Loader size={16} class="mr-2 animate-spin" />
			Exporting All...
		{:else}
			<FileSpreadsheet size={16} class="mr-2" />
			Export All {OutletList.length > 0 ? `(${OutletList.length})` : ''}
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
