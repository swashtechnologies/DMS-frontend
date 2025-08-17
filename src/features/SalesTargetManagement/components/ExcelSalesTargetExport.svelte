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

	// Props
	export let selectedSalesTargetIds = [];
	export let salesTargetList = [];
	export let isSalesTargetLoading = false;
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

	// Format date for display and Excel
	function formatDate(dateString) {
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}

	// Format currency for display
	function formatCurrency(value) {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'NRS',
			minimumFractionDigits: 2
		}).format(value);
	}

	// Helper to calculate achievement percentage
	function calculateAchievementPercentage(achievement, target) {
		if (!target) return '0%';
		return `${Math.round((achievement / target) * 100)}%`;
	}

	// Prepare data for Excel export with well-formatted columns
	function prepareExcelData(targets) {
		// Transform data for Excel export
		return targets.map((target) => {
			// Extract user path information
			const nsm = target.userPath?.find((user) => user.role === 'NSM') || {};
			const rsm = target.userPath?.find((user) => user.role === 'RSM') || {};
			const asm = target.userPath?.find((user) => user.role === 'ASM') || {};

			return {
				Tenant: target.tenant?.name || '',
				'Tenant Code': target.tenant?.code || '',
				'DSE Name': target.dse?.username || '',
				'DSE Email': target.dse?.email || '',
				'DSE Phone': target.dse?.phoneNumber || '',
				NSM: nsm.username || '',
				RSM: rsm.username || '',
				ASM: asm.username || '',
				'Sales Target (NRS)': target.salesTargetValue || 0,
				'Achievement (NRS)': target.achievement || 0,
				'Achievement %': calculateAchievementPercentage(
					target.achievement,
					target.salesTargetValue
				),
				'Start Date': formatDate(target.startDate),
				'End Date': formatDate(target.endDate),
				'Created At': formatDate(target.createdAt),
				'Updated At': formatDate(target.updatedAt),
				ID: target._id || ''
			};
		});
	}

	// Configure worksheet columns width for better readability
	function configureWorksheet(worksheet) {
		// Set column widths for better readability
		const colWidths = {
			A: 15, // Tenant
			B: 15, // Tenant Code
			C: 20, // dse Name
			D: 25, // dse Email
			E: 15, // dse Phone
			F: 20, // NSM
			G: 20, // RSM
			H: 20, // ASM
			I: 15, // Sales Target
			J: 15, // Achievement
			K: 12, // Achievement %
			L: 15, // Start Date
			M: 15, // End Date
			N: 18, // Created At
			O: 18, // Updated At
			P: 24 // ID
		};

		// Apply column widths
		Object.entries(colWidths).forEach(([col, width]) => {
			worksheet['!cols'] = worksheet['!cols'] || [];
			const colIndex = col.charCodeAt(0) - 'A'.charCodeAt(0);
			worksheet['!cols'][colIndex] = { wch: width };
		});

		return worksheet;
	}

	// Export function for a single  sales target record
	async function exportSingleSalesTargetRecord(SalesTargetId) {
		try {
			isExporting = true;

			// Find the target record
			const targetRecord = salesTargetList.find((record) => record._id === SalesTargetId);

			if (!targetRecord) {
				throw new Error('Target record not found');
			}

			// Prepare data for Excel
			const excelData = prepareExcelData([targetRecord]);

			// Create workbook
			const worksheet = XLSX.utils.json_to_sheet(excelData);

			// Configure worksheet (column widths, etc.)
			configureWorksheet(worksheet);

			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Target');

			// Export filename
			const fileName = `_Sales_Target_${targetRecord._id}_${new Date().toISOString().split('T')[0]}.xlsx`;

			// Write and download
			XLSX.writeFile(workbook, fileName);

			// Update status
			exportStatus = 'success';
			exportMessage = 'Export successful!';

			// Dispatch event
			dispatch('export', {
				success: true,
				message: 'Export successful',
				count: 1
			});
		} catch (error) {
			console.error('Export error:', error);
			exportStatus = 'error';
			exportMessage = `Export failed: ${error.message}`;

			dispatch('export', {
				success: false,
				message: error.message
			});
		} finally {
			isExporting = false;
			resetExportStatus();
		}
	}

	// Export function for multiple  sales target records
	async function exportMultipleSalesTargetRecords(SalesTargetIds) {
		try {
			isExporting = true;

			// Filter target records
			const targetRecords = salesTargetList.filter((record) => SalesTargetIds.includes(record._id));

			if (targetRecords.length === 0) {
				throw new Error('No target records found with the selected IDs');
			}

			// Prepare data for Excel
			const excelData = prepareExcelData(targetRecords);

			// Create workbook
			const worksheet = XLSX.utils.json_to_sheet(excelData);

			// Configure worksheet (column widths, etc.)
			configureWorksheet(worksheet);

			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Targets');

			// Export filename
			const fileName = `_Sales_Targets_${targetRecords.length}_Records_${new Date().toISOString().split('T')[0]}.xlsx`;

			// Write and download
			XLSX.writeFile(workbook, fileName);

			// Update status
			exportStatus = 'success';
			exportMessage = `Exported ${targetRecords.length} records successfully!`;

			// Dispatch event
			dispatch('export', {
				success: true,
				message: 'Export successful',
				count: targetRecords.length
			});
		} catch (error) {
			console.error('Export error:', error);
			exportStatus = 'error';
			exportMessage = `Export failed: ${error.message}`;

			dispatch('export', {
				success: false,
				message: error.message
			});
		} finally {
			isExporting = false;
			resetExportStatus();
		}
	}

	// Export all  sales target records
	async function exportAllSalesTargetRecords() {
		try {
			isExporting = true;

			if (salesTargetList.length === 0) {
				throw new Error('No target records available to export');
			}

			// Prepare data for Excel
			const excelData = prepareExcelData(salesTargetList);

			// Create workbook
			const worksheet = XLSX.utils.json_to_sheet(excelData);

			// Configure worksheet (column widths, etc.)
			configureWorksheet(worksheet);

			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'All Sales Targets');

			// Export filename
			const fileName = `All__Sales_Targets_${salesTargetList.length}_Records_${new Date().toISOString().split('T')[0]}.xlsx`;

			// Write and download
			XLSX.writeFile(workbook, fileName);

			// Update status
			exportStatus = 'success';
			exportMessage = `Exported all ${salesTargetList.length} records successfully!`;

			// Dispatch event
			dispatch('export', {
				success: true,
				message: 'Export successful',
				count: salesTargetList.length
			});
		} catch (error) {
			console.error('Export error:', error);
			exportStatus = 'error';
			exportMessage = `Export failed: ${error.message}`;

			dispatch('export', {
				success: false,
				message: error.message
			});
		} finally {
			isExporting = false;
			resetExportStatus();
		}
	}
</script>

<div class="flex flex-wrap items-center gap-3">
	<!-- Export Single  Sales Target -->
	{#if selectedSalesTargetIds.length === 1}
		<button
			on:click={() => exportSingleSalesTargetRecord(selectedSalesTargetIds[0])}
			disabled={disabled || isSalesTargetLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export Sales Target
			{/if}
		</button>
		<!-- Export Selected  Sales Targets -->
	{:else if selectedSalesTargetIds.length > 1}
		<button
			on:click={() => exportMultipleSalesTargetRecords(selectedSalesTargetIds)}
			disabled={disabled || isSalesTargetLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export {selectedSalesTargetIds.length} Sales Targets
			{/if}
		</button>
	{/if}

	<!-- Export All  Sales Targets -->
	<button
		on:click={exportAllSalesTargetRecords}
		disabled={disabled || isSalesTargetLoading || salesTargetList.length === 0 || isExporting}
		class={getButtonClass('secondary')}
	>
		{#if isExporting}
			<Loader size={16} class="mr-2 animate-spin" />
			Exporting All...
		{:else}
			<FileSpreadsheet size={16} class="mr-2" />
			Export All {salesTargetList.length > 0 ? `(${salesTargetList.length})` : ''}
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
