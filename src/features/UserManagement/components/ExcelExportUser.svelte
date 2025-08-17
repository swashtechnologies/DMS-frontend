<script>
	import { createEventDispatcher } from 'svelte';
	import * as XLSX from 'xlsx';

	export let users = [];
	export let tenantList = [];

	// Function to create a hierarchical reporting structure sheet
	function createReportingHierarchySheet(workbook, users, userMap) {
		// Find top-level users (those without a reportsTo or reportsTo is null)
		const topLevelUsers = users.filter((user) => !user.reportsTo);

		// Create hierarchical data
		const hierarchyData = [];

		// Process hierarchy with indentation to show relationships
		function processHierarchy(user, level = 0, index = 1) {
			const prefix = level > 0 ? '  '.repeat(level) + '└─ ' : '';

			// Add the user to the hierarchy data
			hierarchyData.push({
				Level: level + 1,
				User: prefix + user.username,
				Email: user.email,
				Role: user.role,
				Tenant: user.tenantId?.name || 'N/A',
				Phone: user.phoneNumber || 'N/A'
			});

			// Find users that report to this user
			const directReports = users.filter((u) => u.reportsTo && u.reportsTo._id === user._id);

			// Process each direct report
			directReports.forEach((report, idx) => {
				processHierarchy(report, level + 1, idx + 1);
			});
		}

		// Process all top level users
		topLevelUsers.forEach((user, index) => {
			processHierarchy(user, 0, index + 1);
		});

		// Create the worksheet
		if (hierarchyData.length > 0) {
			const hierarchySheet = XLSX.utils.json_to_sheet(hierarchyData);

			// Add column widths for better readability
			const wscols = [
				{ wch: 6 }, // Level column
				{ wch: 40 }, // User column (with indentation)
				{ wch: 30 }, // Email column
				{ wch: 15 }, // Role column
				{ wch: 20 }, // Tenant column
				{ wch: 15 } // Phone column
			];

			hierarchySheet['!cols'] = wscols;

			XLSX.utils.book_append_sheet(workbook, hierarchySheet, 'Reporting Hierarchy');
		}
	}

	const dispatch = createEventDispatcher();

	// Function to export a simple flat list of users
	function exportSimpleExcel() {
		if (!users || users.length === 0) {
			alert('No users to export');
			return;
		}

		// Prepare the data for export
		const exportData = users.map((user) => ({
			Username: user.username,
			Email: user.email,
			Phone: user.phoneNumber || 'N/A',
			Role: user.role,
			Tenant: user.tenantId?.name || 'N/A',
			'Document Type': user.documentType || 'N/A',
			'Document Number': user.documentNumber || 'N/A',
			'Business Name': user.businessName || 'N/A',
			Status: user.status,
			'Created At': new Date(user.createdAt).toLocaleString(),
			'Updated At': new Date(user.updatedAt).toLocaleString()
		}));

		// Create workbook and worksheet
		const worksheet = XLSX.utils.json_to_sheet(exportData);
		const workbook = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(workbook, worksheet, 'Users');

		// Generate and download the file
		XLSX.writeFile(workbook, 'user_export.xlsx');
	}

	// Function to export hierarchical structure of users
	function exportHierarchicalExcel() {
		if (!users || users.length === 0) {
			alert('No users to export');
			return;
		}

		// Create a map of user IDs to users for quick lookup
		const userMap = {};
		users.forEach((user) => {
			userMap[user._id] = user;
		});

		// Group users by tenant
		const tenantGroups = {};

		// Initialize tenant groups
		tenantList.forEach((tenant) => {
			tenantGroups[tenant._id] = {
				tenantName: tenant.name,
				users: []
			};
		});

		// Group users by tenant
		users.forEach((user) => {
			const tenantId = user.tenantId?._id;
			if (tenantId && tenantGroups[tenantId]) {
				tenantGroups[tenantId].users.push(user);
			} else {
				// Handle users with no tenant or unknown tenant
				if (!tenantGroups['unknown']) {
					tenantGroups['unknown'] = { tenantName: 'Unknown Tenant', users: [] };
				}
				tenantGroups['unknown'].users.push(user);
			}
		});

		// Create workbook
		const workbook = XLSX.utils.book_new();

		// Create a summary sheet
		const summaryData = Object.keys(tenantGroups).map((tenantId) => ({
			Tenant: tenantGroups[tenantId].tenantName,
			'User Count': tenantGroups[tenantId].users.length
		}));

		const summarySheet = XLSX.utils.json_to_sheet(summaryData);
		XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

		// Create sheets for each tenant
		Object.keys(tenantGroups).forEach((tenantId) => {
			const group = tenantGroups[tenantId];

			if (group.users.length > 0) {
				const sheetData = group.users.map((user) => ({
					Username: user.username,
					Email: user.email,
					Phone: user.phoneNumber || 'N/A',
					Role: user.role,
					'Document Type': user.documentType || 'N/A',
					'Document Number': user.documentNumber || 'N/A',
					'Business Name': user.businessName || 'N/A',
					'Reports To': user.reportsTo?.username || 'N/A',
					Status: user.status,
					'Created At': new Date(user.createdAt).toLocaleString()
				}));

				// Create worksheet with tenant name (limited to 31 chars for Excel compatibility)
				const sheetName = group.tenantName.substring(0, 31).replace(/[*?[\]/\\:]/g, '_');
				const sheet = XLSX.utils.json_to_sheet(sheetData);
				XLSX.utils.book_append_sheet(workbook, sheet, sheetName);
			}
		});

		// Create a separate sheet for hierarchical reporting structure
		createReportingHierarchySheet(workbook, users, userMap);

		// Generate and download the file
		XLSX.writeFile(workbook, 'users_by_tenant.xlsx');
	}

	// Function to export just the reporting hierarchy structure
	function exportReportingHierarchy() {
		if (!users || users.length === 0) {
			alert('No users to export');
			return;
		}

		// Create a map of user IDs to users for quick lookup
		const userMap = {};
		users.forEach((user) => {
			userMap[user._id] = user;
		});

		// Create workbook
		const workbook = XLSX.utils.book_new();

		// Create reporting hierarchy sheet
		createReportingHierarchySheet(workbook, users, userMap);

		// Generate and download the file
		XLSX.writeFile(workbook, 'reporting_hierarchy.xlsx');

		// Generate and download the file
		XLSX.writeFile(workbook, 'users_by_tenant.xlsx');
	}
</script>

<div class="flex space-x-2">
	<button
		type="button"
		on:click={exportSimpleExcel}
		class="inline-flex items-center rounded-lg border border-green-600 bg-white px-4 py-2 text-sm font-medium text-green-600 shadow-sm transition-all duration-200 hover:bg-green-50 focus:ring-2 focus:ring-green-500 focus:outline-none"
	>
		<svg
			xmlns="http://www.w3.org/2000/svg"
			class="mr-2 h-5 w-5"
			viewBox="0 0 20 20"
			fill="currentColor"
		>
			<path
				fill-rule="evenodd"
				d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
				clip-rule="evenodd"
			/>
		</svg>
		Simple Export
	</button>

	<button
		type="button"
		on:click={exportHierarchicalExcel}
		class="inline-flex items-center rounded-lg border border-purple-600 bg-white px-4 py-2 text-sm font-medium text-purple-600 shadow-sm transition-all duration-200 hover:bg-purple-50 focus:ring-2 focus:ring-purple-500 focus:outline-none"
	>
		<svg
			xmlns="http://www.w3.org/2000/svg"
			class="mr-2 h-5 w-5"
			viewBox="0 0 20 20"
			fill="currentColor"
		>
			<path
				fill-rule="evenodd"
				d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
				clip-rule="evenodd"
			/>
		</svg>
		Tenant Export
	</button>

	<button
		type="button"
		on:click={exportReportingHierarchy}
		class="inline-flex items-center rounded-lg border border-blue-600 bg-white px-4 py-2 text-sm font-medium text-blue-600 shadow-sm transition-all duration-200 hover:bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
	>
		<svg
			xmlns="http://www.w3.org/2000/svg"
			class="mr-2 h-5 w-5"
			viewBox="0 0 20 20"
			fill="currentColor"
		>
			<path
				d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"
			/>
		</svg>
		Reporting Structure
	</button>
</div>
