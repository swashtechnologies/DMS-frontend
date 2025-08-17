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

	export let selectedWholesaleOutletIds = [];
	export let WholesaleOutletList = [];
	export let isWholesaleOutletLoading = false;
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

	// Function to prepare WholesaleOutlet data for export based on new data structure
	function prepareWholesaleOutletData(WholesaleOutlet) {
		console.log('Preparing WholesaleOutlet data ', WholesaleOutlet);

		// Create a map for route path elements for easy individual column access
		const routePathMap = {};
		if (WholesaleOutlet.routePath && Array.isArray(WholesaleOutlet.routePath)) {
			WholesaleOutlet.routePath.forEach((path) => {
				routePathMap[path.level] = path.name;
			});
		}

		// Create a map for stl path elements for easy individual column access
		const stlPathMap = {};
		if (WholesaleOutlet.stlPath && Array.isArray(WholesaleOutlet.stlPath)) {
			WholesaleOutlet.stlPath.forEach((stl) => {
				stlPathMap[stl.role] = stl.username;
			});
		}

		// Create proper image URL if storePicture is present
		const storePictureUrl = WholesaleOutlet.storePicture ? createAssetUrl(WholesaleOutlet.storePicture) : '';

		// Get location data if available
		const latitude = WholesaleOutlet.location?.latitude || '';
		const longitude = WholesaleOutlet.location?.longitude || '';
		const locationCoordinates = latitude && longitude ? `${latitude}, ${longitude}` : '';

		// Create a flattened object for export with individual path columns
		return {
			'WholesaleOutlet ID': WholesaleOutlet._id || '',
			Name: WholesaleOutlet.name || 'Unnamed WholesaleOutlet',
			'Owner Name': WholesaleOutlet.ownerName || '',
			Channel: WholesaleOutlet.channel || '',
			Category: WholesaleOutlet.category || '',
			'Phone Number': WholesaleOutlet.phoneNumber || '',
			Email: WholesaleOutlet.email || '',
			'Document Type': WholesaleOutlet.documentType || '',
			'Is Wholesale Managed': WholesaleOutlet.isWholesaleManaged ? 'Yes' : 'No',
			'Location Coordinates': locationCoordinates,
			'Store Picture URL': storePictureUrl,
			'Route Name': WholesaleOutlet.route?.name || '',
			'Route ID': WholesaleOutlet.route?._id || '',
			// Route path individual columns
			COUNTRY: routePathMap['COUNTRY'] || '',
			PROVINCE: routePathMap['PROVINCE'] || '',
			TOWN: routePathMap['TOWN'] || '',
			// stl path individual columns
			NSM: stlPathMap['NSM'] || '',
			RSM: stlPathMap['RSM'] || '',
			ASM: stlPathMap['ASM'] || '',
			
			// stl information
			'STL ID': WholesaleOutlet.stl?._id || '',
			'STL Name': WholesaleOutlet.stl?.username || '',
			'Created At': WholesaleOutlet.createdAt ? new Date(WholesaleOutlet.createdAt).toLocaleString() : '',
			Active: WholesaleOutlet.active ? 'Yes' : 'No',
			'Tenant ID': WholesaleOutlet.tenantId || ''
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
				{ wch: 24 }, // WholesaleOutlet ID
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
				
				{ wch: 20 }, // NSM
				{ wch: 20 }, // RSM
				{ wch: 20 }, // ASM
			
				
				{ wch: 24 }, // stl ID
				{ wch: 20 }, // stl Name
				{ wch: 15 }, // stl Role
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
			XLSX.utils.book_append_sheet(wb, ws, 'WholesaleOutlets');

			// Generate the Excel file and trigger download
			XLSX.writeFile(wb, `${filename}.xlsx`);

			// Update status and dispatch success event
			exportStatus = 'success';
			exportMessage = `Successfully exported ${data.length} WholesaleOutlet${data.length > 1 ? 's' : ''}`;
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

	// Export all WholesaleOutlet records
	async function exportAllWholesaleOutletRecords() {
		if (WholesaleOutletList.length === 0) {
			exportStatus = 'error';
			exportMessage = 'No WholesaleOutlets available to export';
			dispatch('export-error', { message: exportMessage });
			resetExportStatus();
			return;
		}

		const data = WholesaleOutletList.map((WholesaleOutlet) => prepareWholesaleOutletData(WholesaleOutlet));
		await exportToExcel(data, `All_WholesaleOutlet_Records_${new Date().toISOString().slice(0, 10)}`);
	}

	// Export a single WholesaleOutlet record
	async function exportSingleWholesaleOutletRecord(WholesaleOutletId) {
		const WholesaleOutlet = WholesaleOutletList.find((o) => o._id === WholesaleOutletId);
		if (!WholesaleOutlet) {
			exportStatus = 'error';
			exportMessage = 'WholesaleOutlet not found';
			dispatch('export-error', { message: exportMessage });
			resetExportStatus();
			return;
		}

		const data = [prepareWholesaleOutletData(WholesaleOutlet)];
		const safeFilename = WholesaleOutlet.name
			? WholesaleOutlet.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()
			: 'WholesaleOutlet';
		await exportToExcel(data, `WholesaleOutlet_${safeFilename}`);
	}

	// Export multiple WholesaleOutlet records
	async function exportMultipleWholesaleOutletRecords(WholesaleOutletIds) {
		const WholesaleOutlets = WholesaleOutletList.filter((o) => WholesaleOutletIds.includes(o._id));
		if (WholesaleOutlets.length === 0) {
			exportStatus = 'error';
			exportMessage = 'No WholesaleOutlets found with the selected IDs';
			dispatch('export-error', { message: exportMessage });
			resetExportStatus();
			return;
		}

		const data = WholesaleOutlets.map((WholesaleOutlet) => prepareWholesaleOutletData(WholesaleOutlet));
		await exportToExcel(data, `Selected_WholesaleOutlets_${new Date().toISOString().slice(0, 10)}`);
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
	{#if selectedWholesaleOutletIds.length === 1}
		<button
			on:click={() => exportSingleWholesaleOutletRecord(selectedWholesaleOutletIds[0])}
			disabled={disabled || isWholesaleOutletLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export WholesaleOutlet Record
			{/if}
		</button>
		<!-- Export Selected WholesaleOutlets -->
	{:else if selectedWholesaleOutletIds.length > 1}
		<button
			on:click={() => exportMultipleWholesaleOutletRecords(selectedWholesaleOutletIds)}
			disabled={disabled || isWholesaleOutletLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export {selectedWholesaleOutletIds.length} WholesaleOutlet Records
			{/if}
		</button>
	{/if}

	<!-- Export All Orders -->
	<button
		on:click={exportAllWholesaleOutletRecords}
		disabled={disabled || isWholesaleOutletLoading || WholesaleOutletList.length === 0 || isExporting}
		class={getButtonClass('secondary')}
	>
		{#if isExporting}
			<Loader size={16} class="mr-2 animate-spin" />
			Exporting All...
		{:else}
			<FileSpreadsheet size={16} class="mr-2" />
			Export All {WholesaleOutletList.length > 0 ? `(${WholesaleOutletList.length})` : ''}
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
