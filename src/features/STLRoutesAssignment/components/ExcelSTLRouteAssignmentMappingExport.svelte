<script>
	import { FileSpreadsheet, Download } from 'lucide-svelte';
	import * as XLSX from 'xlsx';

	// Props
	/** Array of route-weekday mappings to export */
	export let mappings = [];

	/** Whether the export button is disabled */
	export let disabled = false;

	/**
	 * Array of potential user roles in their hierarchical order
	 * Used for organizing columns in a standardized way
	 */
	const ROLE_HIERARCHY = ['NSM', 'RSM', 'ASM', 'STL', 'DIST', 'OTHER'];

	/**
	 * Extracts all unique roles from the mappings data
	 * @param {Array} mappings - The mappings to analyze
	 * @returns {Array} - Array of unique roles in proper hierarchy order
	 */
	function extractUniqueRoles(mappings) {
		// Collect all unique roles from the mappings
		const uniqueRoles = new Set();

		mappings.forEach((mapping) => {
			// Add STL as a role if it exists in the mapping
			if (mapping.stl) {
				uniqueRoles.add('STL');
			}

			// Add roles from userPath
			if (mapping.userPath && Array.isArray(mapping.userPath)) {
				mapping.userPath.forEach((user) => {
					if (user.role) {
						uniqueRoles.add(user.role.toUpperCase());
					}
				});
			}
		});

		// Sort roles based on the predefined hierarchy
		return [...uniqueRoles].sort((a, b) => {
			const indexA =
				ROLE_HIERARCHY.indexOf(a) !== -1
					? ROLE_HIERARCHY.indexOf(a)
					: ROLE_HIERARCHY.indexOf('OTHER');
			const indexB =
				ROLE_HIERARCHY.indexOf(b) !== -1
					? ROLE_HIERARCHY.indexOf(b)
					: ROLE_HIERARCHY.indexOf('OTHER');
			return indexA - indexB;
		});
	}

	/**
	 * Formats mapping data for Excel export with role-based column headers
	 * @param {Array} mappings - The mappings to format
	 * @returns {Array} Formatted data for Excel
	 */
	function formatMappingsForExport(mappings) {
		// Extract all unique roles from the mappings
		const uniqueRoles = extractUniqueRoles(mappings);

		return mappings.map((mapping) => {
			// Base data object with standard fields
			const rowData = {
				'Route Name': mapping.route?.name || '',
				Weekdays: mapping.weekdays ? mapping.weekdays.join(', ') : '',
				Tenant: mapping.tenant?.name || '',
				'Created At': new Date(mapping.createdAt).toLocaleString(),
				'Updated At': new Date(mapping.updatedAt).toLocaleString()
			};

			// Initialize all role columns to empty strings
			uniqueRoles.forEach((role) => {
				rowData[role + ' Name'] = '';
				rowData[role + ' Email'] = '';
				rowData[role + ' Phone'] = '';
			});

			// Handle STL specifically if it exists
			if (mapping.stl) {
				rowData['STL Name'] = mapping.stl.username || '';
				rowData['STL Email'] = mapping.stl.email || '';
				rowData['STL Phone'] = mapping.stl.phoneNumber || '';
			}

			// Fill in data for each role from userPath
			const userPath = mapping.userPath || [];
			userPath.forEach((user) => {
				if (user.role) {
					const role = user.role.toUpperCase();
					// If a user has a role that we're tracking, add their details to the columns
					if (uniqueRoles.includes(role)) {
						rowData[role + ' Name'] = user.username || '';
						rowData[role + ' Email'] = user.email || '';
						rowData[role + ' Phone'] = user.phoneNumber || '';
					}
				}
			});

			return rowData;
		});
	}

	/**
	 * Handles the export to Excel with column width optimization
	 */
	function exportToExcel() {
		if (mappings.length === 0) return;

		try {
			// Format the data for Excel
			const formattedData = formatMappingsForExport(mappings);

			// Create a new workbook and worksheet
			const workbook = XLSX.utils.book_new();
			const worksheet = XLSX.utils.json_to_sheet(formattedData);

			// Set column widths for better readability
			const columnWidths = calculateColumnWidths(formattedData);
			worksheet['!cols'] = columnWidths;

			// Add the worksheet to the workbook
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Route Mappings');

			// Generate Excel file and trigger download
			const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
			saveExcelFile(excelBuffer, 'route_mappings_export.xlsx');
		} catch (error) {
			console.error('Error exporting to Excel:', error);
			alert('Failed to export data. Please try again.');
		}
	}

	/**
	 * Calculate appropriate column widths based on content
	 * @param {Array} data - The formatted data
	 * @returns {Array} - Array of column width specifications
	 */
	function calculateColumnWidths(data) {
		if (!data || data.length === 0) return [];

		const columnWidths = {};
		const CHAR_WIDTH = 1.2; // Approximate character width

		// Initialize with header lengths
		const headers = Object.keys(data[0]);
		headers.forEach((header) => {
			columnWidths[header] = header.length * CHAR_WIDTH;
		});

		// Check all values to find maximum length for each column
		data.forEach((row) => {
			headers.forEach((header) => {
				const value = String(row[header] || '');
				const valueLength = value.length * CHAR_WIDTH;
				if (valueLength > columnWidths[header]) {
					columnWidths[header] = valueLength;
				}
			});
		});

		// Convert to array format required by XLSX
		return headers.map((header) => ({
			wch: Math.min(Math.max(columnWidths[header], 10), 50) // Min 10, max 50 chars
		}));
	}

	/**
	 * Creates and triggers download of Excel file
	 * @param {ArrayBuffer} buffer - The Excel file data
	 * @param {string} fileName - The name of the file to download
	 */
	function saveExcelFile(buffer, fileName) {
		// Create a Blob from the Excel buffer
		const data = new Blob([buffer], {
			type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
		});

		// Create download link and trigger click
		const url = window.URL.createObjectURL(data);
		const link = document.createElement('a');
		link.href = url;
		link.download = fileName;
		link.click();

		// Clean up
		setTimeout(() => {
			window.URL.revokeObjectURL(url);
		}, 100);
	}
</script>

<div>
	<button
		on:click={exportToExcel}
		class="bg-opacity-30 hover:bg-opacity-50 relative flex items-center gap-2 overflow-hidden rounded-lg bg-white px-4 py-2 font-medium text-gray-800 shadow-sm backdrop-blur-md transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50"
		{disabled}
	>
		<div class="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-blue-500/10"></div>
		<span class="relative z-10 flex items-center">
			<FileSpreadsheet class="mr-2 h-5 w-5 text-purple-600" />
			Export {mappings.length || 0} Selected
			<Download class="ml-1 h-4 w-4 text-purple-600" />
		</span>
	</button>
</div>

<style>
	button:not(:disabled):hover {
		transform: translateY(-1px);
		box-shadow:
			0 4px 6px -1px rgba(0, 0, 0, 0.1),
			0 2px 4px -1px rgba(0, 0, 0, 0.06);
	}
</style>
