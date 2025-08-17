<script>
	import { FileDown, Download, FileSpreadsheet } from 'lucide-svelte';
	import { createEventDispatcher } from 'svelte';
	import createAssetUrl from '$lib/createAssetUrl';
	import * as XLSX from 'xlsx';

	export let selectedWholesaleSCAReportIds = [];
	export let WholesaleSCAReportList = [];
	export let isWholesaleSCAReportLoading = false;
	export let disabled = false;

	const dispatch = createEventDispatcher();

	// Format date for the filename and for Excel
	function formatDate(dateString) {
		const date = new Date(dateString);
		return date.toISOString().split('T')[0];
	}

	// Format time from date
	function formatTime(dateString) {
		const date = new Date(dateString);
		return date.toLocaleTimeString();
	}

	// Helper function to flatten nested objects
	function flattenObject(obj, prefix = '') {
		return Object.keys(obj).reduce((acc, key) => {
			const pre = prefix.length ? `${prefix}_` : '';
			if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
				Object.assign(acc, flattenObject(obj[key], `${pre}${key}`));
			} else if (Array.isArray(obj[key]) && key === 'territoryHierarchy') {
				obj[key].forEach((item) => {
					acc[`territory_${item.level}`] = item.name;
				});
			} else if (Array.isArray(obj[key]) && key === 'superiorHierarchy') {
				obj[key].forEach((item) => {
					acc[`superior_${item.role}`] = item.name;
				});
			} else {
				acc[`${pre}${key}`] = obj[key];
			}
			return acc;
		}, {});
	}

	// Process data for Excel export
	function processReportData(reports) {
		return reports.map((report) => {
			return flattenObject(report);
		});
	}

	// Create and download Excel file
	function createAndDownloadExcel(data, fileName) {
		// Define column widths for better readability
		const columnWidths = {
			_id: { wch: 25 },
			username: { wch: 20 },
			email: { wch: 28 },
			phoneNumber: { wch: 15 },
			callage_totalVisits: { wch: 15 },
			callage_salesCalls: { wch: 15 },
			callage_followUps: { wch: 15 },
			callage_productiveVisits: { wch: 18 },
			callage_totalOrderLines: { wch: 18 },
			callage_avgLinesPerCall: { wch: 20 },
			sales_totalSales: { wch: 15 },
			salesTargets_totalTarget: { wch: 18 },
			attendance_totalAttendance: { wch: 20 },
			attendance_attendancePercentage: { wch: 25 },
			eco_totalOutlets: { wch: 15 },
			eco_activeOutlets: { wch: 15 },
			eco_outletEco: { wch: 15 },
			territory_COUNTRY: { wch: 15 },
			territory_PROVINCE: { wch: 15 },
			territory_TOWN: { wch: 15 },
			territory_TOWN_AREA: { wch: 15 },
			superior_NSM: { wch: 18 },
			superior_RSM: { wch: 18 },
			superior_ASM: { wch: 18 },
		};

		// Create a new workbook
		const workbook = XLSX.utils.book_new();

		// Create headers with better naming
		if (data.length > 0) {
			const headerMapping = {
				_id: 'ID',
				username: 'Username',
				email: 'Email',
				phoneNumber: 'Phone Number',
				callage_totalVisits: 'Total Visits',
				callage_salesCalls: 'Sales Calls',
				callage_followUps: 'Follow Ups',
				callage_productiveVisits: 'Productive Visits',
				callage_totalOrderLines: 'Total Order Lines',
				callage_avgLinesPerCall: 'Avg Lines Per Call',
				sales_totalSales: 'Total Sales',
				salesTargets_totalTarget: 'Sales Target',
				attendance_totalAttendance: 'Total Attendance',
				attendance_attendancePercentage: 'Attendance %',
				eco_totalOutlets: 'Total Outlets',
				eco_activeOutlets: 'Active Outlets',
				eco_outletEco: 'Outlet ECO',
				territory_COUNTRY: 'Country',
				territory_PROVINCE: 'Province',
				territory_TOWN: 'Town',
				territory_TOWN_AREA: 'Town Area',
				superior_NSM: 'NSM',
				superior_RSM: 'RSM',
				superior_ASM: 'ASM',
			};

			// Rename keys based on mapping
			data = data.map((item) => {
				const newItem = {};
				Object.keys(item).forEach((key) => {
					const newKey = headerMapping[key] || key;
					newItem[newKey] = item[key];
				});
				return newItem;
			});
		}

		// Convert data to worksheet
		const worksheet = XLSX.utils.json_to_sheet(data);

		// Set column widths
		worksheet['!cols'] = Object.keys(columnWidths).map((key) => columnWidths[key]);

		// Add worksheet to workbook
		XLSX.utils.book_append_sheet(workbook, worksheet, 'Wholesale SCA Reports');

		// Generate Excel file
		const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

		// Create Blob and download
		const blob = new Blob([excelBuffer], {
			type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
		});
		const url = URL.createObjectURL(blob);

		const a = document.createElement('a');
		a.href = url;
		a.download = fileName;
		document.body.appendChild(a);
		a.click();

		// Cleanup
		setTimeout(() => {
			document.body.removeChild(a);
			URL.revokeObjectURL(url);
		}, 0);
	}

	// Export all SCA report records
	function exportAllWholesaleSCAReportRecords() {
		const currentDate = new Date();
		const fileName = `Wholesale_SCA_Reports_All_${formatDate(currentDate)}.xlsx`;

		const processedData = processReportData(WholesaleSCAReportList);
		createAndDownloadExcel(processedData, fileName);

		// Dispatch event for tracking or notifications
		dispatch('export', {
			type: 'all',
			count: WholesaleSCAReportList.length,
			timestamp: currentDate
		});
	}

	// Export single SCA report record
	function exportSingleWholesaleSCAReportRecord(WholesaleSCAReportId) {
		const report = WholesaleSCAReportList.find((report) => report._id === WholesaleSCAReportId);

		if (!report) {
			console.error('Report not found');
			return;
		}

		const currentDate = new Date();
		const fileName = `Wholesale_SCA_Report_${report.username.replace(/\s+/g, '_')}_${formatDate(currentDate)}.xlsx`;

		const processedData = processReportData([report]);
		createAndDownloadExcel(processedData, fileName);

		// Dispatch event for tracking or notifications
		dispatch('export', {
			type: 'single',
			id: WholesaleSCAReportId,
			username: report.username,
			timestamp: currentDate
		});
	}

	// Export multiple SCA report records
	function exportMultipleWholesaleSCAReportRecords(WholesaleSCAReportIds) {
		const reports = WholesaleSCAReportList.filter((report) => WholesaleSCAReportIds.includes(report._id));

		if (reports.length === 0) {
			console.error('No reports found');
			return;
		}

		const currentDate = new Date();
		const fileName = `Wholesale_SCA_Reports_Selected_${reports.length}_${formatDate(currentDate)}.xlsx`;

		const processedData = processReportData(reports);
		createAndDownloadExcel(processedData, fileName);

		// Dispatch event for tracking or notifications
		dispatch('export', {
			type: 'multiple',
			ids: WholesaleSCAReportIds,
			count: reports.length,
			timestamp: currentDate
		});
	}
</script>

<div class="flex items-center space-x-2">
	<!-- Export Single SCA Report -->
	{#if selectedWholesaleSCAReportIds.length === 1}
		<button
			on:click={() => exportSingleWholesaleSCAReportRecord(selectedWholesaleSCAReportIds[0])}
			disabled={disabled || isWholesaleSCAReportLoading}
			class="flex items-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
		>
			<FileDown size={16} class="mr-2" />
			Export WholesaleSCAReport Record
		</button>
		<!-- Export Selected WholesaleSCAReports -->
	{:else if selectedWholesaleSCAReportIds.length > 1}
		<button
			on:click={() => exportMultipleWholesaleSCAReportRecords(selectedWholesaleSCAReportIds)}
			disabled={disabled || isWholesaleSCAReportLoading}
			class="flex items-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
		>
			<FileDown size={16} class="mr-2" />
			Export {selectedWholesaleSCAReportIds.length} WholesaleSCAReport Records
		</button>
	{/if}
	<!-- Export All SCA Reports -->
	<button
		on:click={exportAllWholesaleSCAReportRecords}
		disabled={disabled || isWholesaleSCAReportLoading || WholesaleSCAReportList.length === 0}
		class="flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
	>
		<FileSpreadsheet size={16} class="mr-2" />
		Export All WholesaleSCAReport Records
	</button>
</div>
