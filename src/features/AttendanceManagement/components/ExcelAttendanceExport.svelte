<script>
	import { FileDown, Download, FileSpreadsheet } from 'lucide-svelte';
	import { createEventDispatcher } from 'svelte';
	import * as XLSX from 'xlsx';

	export let selectedAttendanceIds = [];
	export let attendanceList = [];
	export let disabled = false;
	export let isAttendanceLoading = false;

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

	// Create workbook and worksheet for Excel export
	function prepareWorkbook(records) {
		// Define headers for the Excel sheet
		const headers = [
			'Date',
			'Username',
			'Role',
			'Email',
			'Phone',
			'Territory',
			'Status',
			'Check-in Time',
			'Check-out Time',
			'Reports To',
			'Hierarchy Path'
		];

		// Process records to extract relevant data
		const data = records.map((record) => {
			// Get territory name - use first territory in list if available
			const territory =
				record.territories && record.territories.length > 0 ? record.territories[0].name : 'N/A';

			// Get report to information - direct manager username
			const reportsTo =
				record.userHierarchy && record.userHierarchy.length > 0
					? record.userHierarchy[record.userHierarchy.length - 1].username
					: 'N/A';

			// Create hierarchy path string
			const hierarchyPath = record.userHierarchy
				? record.userHierarchy.map((user) => `${user.role}: ${user.username}`).join(' > ')
				: 'N/A';

			return [
				formatDate(record.createdAt || new Date()),
				record.username || 'N/A',
				record.role || 'N/A',
				record.email || 'N/A',
				record.phoneNumber || 'N/A',
				territory,
				record.status || 'N/A',
				record.checkinTime ? formatTime(record.checkinTime) : 'N/A',
				record.checkoutTime ? formatTime(record.checkoutTime) : 'Not checked out',
				reportsTo,
				hierarchyPath
			];
		});

		// Create workbook and worksheet for attendance data
		const worksheet = XLSX.utils.aoa_to_sheet([headers, ...data]);
		const workbook = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance Records');

		// Create additional worksheet for territory hierarchy
		if (
			records.length > 0 &&
			records[0].territoryHierarchies &&
			records[0].territoryHierarchies.length > 0
		) {
			const territoryHeaders = ['ID', 'Name', 'Level', 'Parent ID', 'Hierarchy Path'];
			const territoryData = records[0].territoryHierarchies.map((territory) => [
				territory._id,
				territory.name,
				territory.level,
				territory.parentTerritoryId || 'N/A',
				territory.hierarchyPath
					.map((id) => {
						// Find the territory name from the id
						const found = records[0].territoryHierarchies.find((t) => t._id === id);
						return found ? found.name : id;
					})
					.join(' > ')
			]);

			const territoryWorksheet = XLSX.utils.aoa_to_sheet([territoryHeaders, ...territoryData]);
			XLSX.utils.book_append_sheet(workbook, territoryWorksheet, 'Territory Hierarchy');

			// Set column widths for territory sheet
			territoryWorksheet['!cols'] = [
				{ wch: 25 }, // ID
				{ wch: 15 }, // Name
				{ wch: 15 }, // Level
				{ wch: 25 }, // Parent ID
				{ wch: 50 } // Hierarchy Path
			];
		}

		// Create additional worksheet for user hierarchy details
		if (records.length > 0 && records[0].userHierarchy && records[0].userHierarchy.length > 0) {
			const userHierarchyHeaders = [
				'ID',
				'Username',
				'Role',
				'Email',
				'Phone',
				'Reports To',
				'Status'
			];

			const userHierarchyData = records[0].userHierarchy.map((user) => [
				user._id,
				user.username,
				user.role,
				user.email,
				user.phoneNumber,
				user.reportsTo ? 'Has Manager' : 'Top Level',
				user.status
			]);

			const userHierarchyWorksheet = XLSX.utils.aoa_to_sheet([
				userHierarchyHeaders,
				...userHierarchyData
			]);
			XLSX.utils.book_append_sheet(workbook, userHierarchyWorksheet, 'User Hierarchy');

			// Set column widths for user hierarchy sheet
			userHierarchyWorksheet['!cols'] = [
				{ wch: 25 }, // ID
				{ wch: 20 }, // Username
				{ wch: 10 }, // Role
				{ wch: 25 }, // Email
				{ wch: 15 }, // Phone
				{ wch: 15 }, // Reports To
				{ wch: 10 } // Status
			];
		}

		// Set column widths for better readability
		const wscols = [
			{ wch: 12 }, // Date
			{ wch: 20 }, // Username
			{ wch: 10 }, // Role
			{ wch: 25 }, // Email
			{ wch: 15 }, // Phone
			{ wch: 15 }, // Territory
			{ wch: 10 }, // Status
			{ wch: 15 }, // Check-in Time
			{ wch: 15 }, // Check-out Time
			{ wch: 20 }, // Reports To
			{ wch: 50 } // Hierarchy Path
		];
		worksheet['!cols'] = wscols;

		return workbook;
	}

	// Download the Excel file
	function downloadWorkbook(workbook, filename) {
		XLSX.writeFile(workbook, filename);
		dispatch('exported', { success: true, filename });
	}

	// Export all attendance records
	function exportAllAttendanceRecords() {
		if (attendanceList.length === 0) return;

		const workbook = prepareWorkbook(attendanceList);
		const today = formatDate(new Date());
		const filename = `All_Attendance_Records_${today}.xlsx`;

		downloadWorkbook(workbook, filename);
	}

	// Export multiple selected attendance records
	function exportMultipleAttendanceRecords(selectedAttendanceIds) {
		if (selectedAttendanceIds.length === 0) return;

		const selectedRecords = attendanceList.filter((record) =>
			selectedAttendanceIds.includes(record._id)
		);

		const workbook = prepareWorkbook(selectedRecords);
		const today = formatDate(new Date());
		const filename = `Selected_Attendance_Records_${today}.xlsx`;

		downloadWorkbook(workbook, filename);
	}

	// Export a single attendance record
	function exportSingleAttendanceRecord(selectedAttendanceId) {
		const record = attendanceList.find((record) => record._id === selectedAttendanceId);
		if (!record) return;

		const workbook = prepareWorkbook([record]);

		// Use user's name in filename for single record
		const sanitizedName = record.username ? record.username.replace(/\s+/g, '_') : 'unnamed';
		const date = formatDate(record.createdAt || new Date());
		const filename = `Attendance_${sanitizedName}_${date}.xlsx`;

		downloadWorkbook(workbook, filename);
	}
</script>

<div class="flex items-center space-x-2">
	<!-- Export Single Order -->
	{#if selectedAttendanceIds.length === 1}
		<button
			on:click={() => exportSingleAttendanceRecord(selectedAttendanceIds[0])}
			disabled={disabled || isAttendanceLoading}
			class="flex items-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
		>
			<FileDown size={16} class="mr-2" />
			Export Attendance Record
		</button>
		<!-- Export Selected Attendances -->
	{:else if selectedAttendanceIds.length > 1}
		<button
			on:click={() => exportMultipleAttendanceRecords(selectedAttendanceIds)}
			disabled={disabled || isAttendanceLoading}
			class="flex items-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
		>
			<FileDown size={16} class="mr-2" />
			Export {selectedAttendanceIds.length} Attendance Records
		</button>
	{/if}
	<!-- Export All Orders -->
	<button
		on:click={exportAllAttendanceRecords}
		disabled={disabled || isAttendanceLoading || attendanceList.length === 0}
		class="flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
	>
		<FileSpreadsheet size={16} class="mr-2" />
		Export All Attendance Records
	</button>
</div>
