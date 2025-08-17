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

	export let selectedLeaveRequestIds = [];
	export let leaveRequestList = [];
	export let isLeaveRequestLoading = false;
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

	// Helper function to get all unique roles from userPath arrays across all LeaveRequests
	function getAllUserPathRoles(leaveRequests) {
		const roleSet = new Set();
		leaveRequests.forEach((request) => {
			if (request.userPath && Array.isArray(request.userPath)) {
				request.userPath.forEach((user) => {
					if (user.role) {
						roleSet.add(user.role);
					}
				});
			}
		});
		return Array.from(roleSet);
	}

	// Helper function to prepare LeaveRequest data for export
	function prepareLeaveRequestData(leaveRequests) {
		// Get all unique roles from userPath arrays
		const allRoles = getAllUserPathRoles(leaveRequests);

		return leaveRequests.map((request) => {
			// Create the base data object with standard fields
			const leaveRequestData = {
				ID: request._id,
				'Employee Name': request.userInfo?.username || '',
				'Employee Email': request.userInfo?.email || '',
				'Employee Phone': request.userInfo?.phoneNumber || '',
				'Employee Role': request.userInfo?.role || '',
				'Request Date': formatDate(request.requestedDate),
				'Leave Start Date': formatDate(request.leaveStartDate),
				'Leave End Date': formatDate(request.leaveEndDate),
				Status: request.status,
				'Leave Reason': request.leaveReason || '',
				'Profile Picture': request.userInfo?.profilePicture
					? createAssetUrl(request.userInfo.profilePicture)
					: 'N/A'
			};

			// Add userPath data for each role - now processing an array of users
			if (request.userPath && Array.isArray(request.userPath)) {
				// Create a map for quick lookup of users by role
				const userPathMap = {};
				request.userPath.forEach((user) => {
					if (user.role) {
						userPathMap[user.role] = user;
					}
				});

				// Add a column for each possible role
				allRoles.forEach((role) => {
					const user = userPathMap[role];
					leaveRequestData[`${role} Name`] = user ? user.username || '' : '';
					leaveRequestData[`${role} Email`] = user ? user.email || '' : '';
					leaveRequestData[`${role} Phone`] = user ? user.phoneNumber || '' : '';
				});
			}

			return leaveRequestData;
		});
	}

	// Set column widths for better readability
	function setColumnWidths(worksheet, leaveRequests) {
		// Count how many columns we need based on userPath roles
		const allRoles = getAllUserPathRoles(leaveRequests);
		const extraColumns = allRoles.length * 3; // 3 columns per role (name, email, phone)

		const columnWidths = [
			{ wch: 24 }, // ID
			{ wch: 20 }, // Employee Name
			{ wch: 25 }, // Employee Email
			{ wch: 15 }, // Employee Phone
			{ wch: 15 }, // Employee Role
			{ wch: 15 }, // Request Date
			{ wch: 15 }, // Leave Start Date
			{ wch: 15 }, // Leave End Date
			{ wch: 12 }, // Status
			{ wch: 25 }, // Leave Reason
			{ wch: 30 } // Profile Picture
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

	// Export function for a single LeaveRequest record
	async function exportSingleLeaveRequest(leaveRequestId) {
		try {
			isExporting = true;

			// Find the LeaveRequest by ID
			const leaveRequest = leaveRequestList.find((p) => p._id === leaveRequestId);
			if (!leaveRequest) {
				throw new Error('Leave request not found');
			}

			const data = prepareLeaveRequestData([leaveRequest]);
			const worksheet = XLSX.utils.json_to_sheet(data);

			// Apply column widths and styles
			setColumnWidths(worksheet, [leaveRequest]);

			// Create workbook and append the worksheet
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Leave Request');

			// Generate filename with employee name and date
			const employeeName = leaveRequest.userInfo?.username || 'Employee';
			const filename = `Leave_Request_${employeeName.replace(/\s+/g, '_')}_${formatDate(leaveRequest.requestedDate).replace(/\s+/g, '_')}.xlsx`;

			// Write and download the file
			XLSX.writeFile(workbook, filename);

			exportStatus = 'success';
			exportMessage = 'Leave request exported successfully';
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

	// Export function for multiple LeaveRequest records
	async function exportMultipleLeaveRequests(leaveRequestIds) {
		try {
			isExporting = true;

			// Find all selected LeaveRequests
			const selectedLeaveRequests = leaveRequestList.filter((p) => leaveRequestIds.includes(p._id));
			if (selectedLeaveRequests.length === 0) {
				throw new Error('No leave requests found');
			}

			const data = prepareLeaveRequestData(selectedLeaveRequests);
			const worksheet = XLSX.utils.json_to_sheet(data);

			// Apply column widths and styles
			setColumnWidths(worksheet, selectedLeaveRequests);

			// Create workbook and append the worksheet
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Leave Requests');

			// Generate filename with date range
			const currentDate = new Date().toISOString().split('T')[0];
			const filename = `Leave_Requests_${selectedLeaveRequests.length}_items_${currentDate}.xlsx`;

			// Write and download the file
			XLSX.writeFile(workbook, filename);

			exportStatus = 'success';
			exportMessage = `${selectedLeaveRequests.length} leave requests exported`;
			dispatch('export-complete', { success: true, count: selectedLeaveRequests.length });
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

	// Export all LeaveRequest records
	async function exportAllLeaveRequests() {
		try {
			isExporting = true;

			if (leaveRequestList.length === 0) {
				throw new Error('No leave requests available');
			}

			const data = prepareLeaveRequestData(leaveRequestList);
			const worksheet = XLSX.utils.json_to_sheet(data);

			// Apply column widths and styles
			setColumnWidths(worksheet, leaveRequestList);

			// Create workbook and append the worksheet
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'All Leave Requests');

			// Generate filename with date
			const currentDate = new Date().toISOString().split('T')[0];
			const filename = `All_Leave_Requests_${currentDate}.xlsx`;

			// Write and download the file
			XLSX.writeFile(workbook, filename);

			exportStatus = 'success';
			exportMessage = `${leaveRequestList.length} leave requests exported`;
			dispatch('export-complete', { success: true, count: leaveRequestList.length });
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
	<!-- Export Single Leave Request -->
	{#if selectedLeaveRequestIds.length === 1}
		<button
			on:click={() => exportSingleLeaveRequest(selectedLeaveRequestIds[0])}
			disabled={disabled || isLeaveRequestLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export Leave Request
			{/if}
		</button>
		<!-- Export Selected Leave Requests -->
	{:else if selectedLeaveRequestIds.length > 1}
		<button
			on:click={() => exportMultipleLeaveRequests(selectedLeaveRequestIds)}
			disabled={disabled || isLeaveRequestLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export {selectedLeaveRequestIds.length} Leave Requests
			{/if}
		</button>
	{/if}

	<!-- Export All Leave Requests -->
	<button
		on:click={exportAllLeaveRequests}
		disabled={disabled || isLeaveRequestLoading || leaveRequestList.length === 0 || isExporting}
		class={getButtonClass('secondary')}
	>
		{#if isExporting}
			<Loader size={16} class="mr-2 animate-spin" />
			Exporting All...
		{:else}
			<FileSpreadsheet size={16} class="mr-2" />
			Export All {leaveRequestList.length > 0 ? `(${leaveRequestList.length})` : ''}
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
