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

	export let selectedJourneyIds = [];
	export let journeyList = [];
	export let isJourneyLoading = false;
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

	// Helper function to get all unique roles from userPath arrays across all journeys
	function getAllUserPathRoles(journeys) {
		const roleSet = new Set();
		journeys.forEach((journey) => {
			if (journey.userPath && Array.isArray(journey.userPath)) {
				journey.userPath.forEach((user) => {
					if (user.role) {
						roleSet.add(user.role);
					}
				});
			}
		});
		return Array.from(roleSet);
	}

	// Helper function to prepare journey data for export
	function prepareJourneyData(journeys) {
		// Get all unique roles from userPath arrays
		const allRoles = getAllUserPathRoles(journeys);

		return journeys.map((journey) => {
			// Create the base data object with standard fields
			const journeyData = {
				ID: journey._id,
				Weekday: journey.weekday,
				DistributorName: journey.distributorName,
				Date: formatDate(journey.date),
				'BS Date': journey.bsDate,
				From: journey.from,
				To: journey.to,
				'Night Stay': journey.night,
				Remarks: journey.remarks,
				Username: journey.username,
				Role: journey.role,
				'Phone Number': journey.phoneNumber,
				Email: journey.email,
				Tenant: journey.tenant?.name || ''
			};

			// Add userPath data for each role - now processing an array of users
			if (journey.userPath && Array.isArray(journey.userPath)) {
				// Create a map for quick lookup of users by role
				const userPathMap = {};
				journey.userPath.forEach((user) => {
					if (user.role) {
						userPathMap[user.role] = user;
					}
				});

				// Add a column for each possible role
				allRoles.forEach((role) => {
					const user = userPathMap[role];
					journeyData[`${role} Name`] = user ? user.username || '' : '';
					journeyData[`${role} Email`] = user ? user.email || '' : '';
					journeyData[`${role} Phone`] = user ? user.phoneNumber || '' : '';
				});
			}

			return journeyData;
		});
	}

	// Set column widths for better readability
	function setColumnWidths(worksheet, journeys) {
		// Count how many columns we need based on userPath roles
		const allRoles = getAllUserPathRoles(journeys);
		const extraColumns = allRoles.length * 3; // 3 columns per role (name, email, phone)

		const columnWidths = [
			{ wch: 24 }, // ID
			{ wch: 10 }, // Weekday,
			{ wch: 25 }, // Distributor
			{ wch: 12 }, // Date
			{ wch: 10 }, // BS Date
			{ wch: 15 }, // From
			{ wch: 15 }, // To
			{ wch: 15 }, // Night Stay
			{ wch: 25 }, // Remarks
			{ wch: 20 }, // Username
			{ wch: 8 }, // Role
			{ wch: 15 }, // Phone Number
			{ wch: 25 }, // Email
			{ wch: 15 } // Tenant
		];

		// Add column widths for userPath roles
		for (let i = 0; i < extraColumns; i++) {
			if (i % 3 === 0) {
				columnWidths.push({ wch: 20 }); // Name
			} else if (i % 3 === 1) {
				columnWidths.push({ wch: 25 }); // Email
			} else {
				columnWidths.push({ wch: 15 }); // Phone
			}
		}

		worksheet['!cols'] = columnWidths;

		// Add some styling to headers
		const range = XLSX.utils.decode_range(worksheet['!ref']);
		for (let C = range.s.c; C <= range.e.c; ++C) {
			const address = XLSX.utils.encode_cell({ r: 0, c: C });
			if (!worksheet[address]) continue;
			worksheet[address].s = {
				font: { bold: true },
				fill: { fgColor: { rgb: 'E9EAED' } }
			};
		}

		return worksheet;
	}

	// Export function for a single journey record
	async function exportSingleJourneyRecord(journeyId) {
		try {
			isExporting = true;

			// Find the journey by ID
			const journey = journeyList.find((j) => j._id === journeyId);
			if (!journey) {
				throw new Error('Journey record not found');
			}

			const data = prepareJourneyData([journey]);
			const worksheet = XLSX.utils.json_to_sheet(data);

			// Apply column widths and styles
			setColumnWidths(worksheet, [journey]);

			// Create workbook and append the worksheet
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Journey Record');

			// Generate filename with date and ID
			const filename = `Journey_${journey.username.replace(/\s+/g, '_')}_${formatDate(journey.date).replace(/\s+/g, '_')}.xlsx`;

			// Write and download the file
			XLSX.writeFile(workbook, filename);

			exportStatus = 'success';
			exportMessage = 'Journey record exported successfully';
			dispatch('export-complete', { success: true, count: 1 });
		} catch (error) {
			console.error('Export error:', error);
			exportStatus = 'error';
			exportMessage = `Export failed: ${error.message}`;
			dispatch('export-complete', { success: false, error: error.message });
		} finally {
			isExporting = false;
			resetExportStatus();
		}
	}

	// Export function for multiple journey records
	async function exportMultipleJourneyRecords(journeyIds) {
		try {
			isExporting = true;

			// Find all selected journeys
			const selectedJourneys = journeyList.filter((j) => journeyIds.includes(j._id));
			if (selectedJourneys.length === 0) {
				throw new Error('No journey records found');
			}

			const data = prepareJourneyData(selectedJourneys);
			const worksheet = XLSX.utils.json_to_sheet(data);

			// Apply column widths and styles
			setColumnWidths(worksheet, selectedJourneys);

			// Create workbook and append the worksheet
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Journey Records');

			// Generate filename with date range
			const currentDate = new Date().toISOString().split('T')[0];
			const filename = `Journey_Records_${selectedJourneys.length}_items_${currentDate}.xlsx`;

			// Write and download the file
			XLSX.writeFile(workbook, filename);

			exportStatus = 'success';
			exportMessage = `${selectedJourneys.length} journey records exported`;
			dispatch('export-complete', { success: true, count: selectedJourneys.length });
		} catch (error) {
			console.error('Export error:', error);
			exportStatus = 'error';
			exportMessage = `Export failed: ${error.message}`;
			dispatch('export-complete', { success: false, error: error.message });
		} finally {
			isExporting = false;
			resetExportStatus();
		}
	}

	// Export all journey records
	async function exportAllJourneyRecords() {
		try {
			isExporting = true;

			if (journeyList.length === 0) {
				throw new Error('No journey records available');
			}

			const data = prepareJourneyData(journeyList);
			const worksheet = XLSX.utils.json_to_sheet(data);

			// Apply column widths and styles
			setColumnWidths(worksheet, journeyList);

			// Create workbook and append the worksheet
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'All Journey Records');

			// Generate filename with date
			const currentDate = new Date().toISOString().split('T')[0];
			const filename = `All_Journey_Records_${currentDate}.xlsx`;

			// Write and download the file
			XLSX.writeFile(workbook, filename);

			exportStatus = 'success';
			exportMessage = `${journeyList.length} journey records exported`;
			dispatch('export-complete', { success: true, count: journeyList.length });
		} catch (error) {
			console.error('Export error:', error);
			exportStatus = 'error';
			exportMessage = `Export failed: ${error.message}`;
			dispatch('export-complete', { success: false, error: error.message });
		} finally {
			isExporting = false;
			resetExportStatus();
		}
	}
</script>

<div class="flex flex-wrap items-center gap-3">
	<!-- Export Single Journey -->
	{#if selectedJourneyIds.length === 1}
		<button
			on:click={() => exportSingleJourneyRecord(selectedJourneyIds[0])}
			disabled={disabled || isJourneyLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export Journey Record
			{/if}
		</button>
		<!-- Export Selected Journeys -->
	{:else if selectedJourneyIds.length > 1}
		<button
			on:click={() => exportMultipleJourneyRecords(selectedJourneyIds)}
			disabled={disabled || isJourneyLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export {selectedJourneyIds.length} Journey Records
			{/if}
		</button>
	{/if}

	<!-- Export All Journeys -->
	<button
		on:click={exportAllJourneyRecords}
		disabled={disabled || isJourneyLoading || journeyList.length === 0 || isExporting}
		class={getButtonClass('secondary')}
	>
		{#if isExporting}
			<Loader size={16} class="mr-2 animate-spin" />
			Exporting All...
		{:else}
			<FileSpreadsheet size={16} class="mr-2" />
			Export All {journeyList.length > 0 ? `(${journeyList.length})` : ''}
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
