<script>
	import { createEventDispatcher } from 'svelte';
	import { FileDown, FileSpreadsheet } from 'lucide-svelte';
	import {
		isWholesaleOutletVisitLoading,
		wholesaleOutletVisitList
	} from '../viewmodels/WholesaleOutletVisitViewModel';
	import * as XLSX from 'xlsx';

	// Props
	export let selectedWholesaleOutletVisitIds = [];
	export let disabled = false;

	const dispatch = createEventDispatcher();

	// Function to format date and time
	const formatDateTime = (dateTimeStr) => {
		if (!dateTimeStr) return '';
		const date = new Date(dateTimeStr);
		return date.toLocaleString();
	};

	// Function to check if visit is successful (orders aren't empty)
	const isVisitSuccessful = (visit) => {
		return visit.orderIds && visit.orderIds.length > 0;
	};

	// Function to prepare data for export
	const prepareWholesaleOutletVisitData = (visit) => {
		// Create flat territory hierarchy columns
		const routePath = visit.routePath || [];
		const territoryHierarchy = {};

		routePath.forEach((territory) => {
			territoryHierarchy[`${territory.level}`] = territory.name;
		});

		// Create flat STL path columns
		const STLPath = visit.STLPath || [];
		const STLHierarchy = {};

		STLPath.forEach((user) => {
			STLHierarchy[`${user.role}`] = user.username;
		});

		// Base information
		return {
			'Visit ID': visit._id,
			'Outlet ID': visit.outletId,
			'Outlet Name': visit.outletName,
			'Outlet Channel': visit.outletChannel,
			'Outlet Category': visit.outletCategory,
			'STL ID': visit.stlId,
			'STL Name': visit.STLInfo ? visit.STLInfo.username : '',
			'Check-in Time': formatDateTime(visit.checkInTime),
			'Check-out Time': formatDateTime(visit.checkOutTime),
			'Is Wholesale Visit': visit.isWholesaleVisit ? 'Yes' : 'No',
			'Visit Remarks': visit.visitRemarks,
			'Distance From Outlet (metre)': visit.distanceFromOutlet || '',
			'Is Off Route': visit.isOffRoute ? 'Yes' : 'No',
			'Route ID': visit.routeId,
			'Route Name': visit.routeInfo ? visit.routeInfo.name : '',
			Latitude: visit.location ? visit.location.latitude : '',
			Longitude: visit.location ? visit.location.longitude : '',
			'Order IDs': visit.orderIds ? visit.orderIds.join(', ') : '',
			'Is Successful': isVisitSuccessful(visit) ? 'Yes' : 'No',
			//...territoryHierarchy,
			...STLHierarchy
		};
	};

	// Export a single outlet visit
	const exportSingleWholesaleOutletVisit = (visitId) => {
		const visit = $wholesaleOutletVisitList.find((v) => v._id === visitId);
		if (!visit) return;

		const data = [prepareWholesaleOutletVisitData(visit)];
		exportToExcel(data, `Wholesale_Outlet_Visit_${visitId}`);
	};

	// Export multiple outlet visits
	const exportMultipleWholesaleOutletVisits = (visitIds) => {
		const data = visitIds
			.map((id) => $wholesaleOutletVisitList.find((visit) => visit._id === id))
			.filter(Boolean)
			.map(prepareWholesaleOutletVisitData);

		exportToExcel(data, `Multiple__Wholesale_Outlet_Visits_${new Date().toISOString().split('T')[0]}`);
	};

	// Export all outlet visits
	const exportAllWholesaleOutletVisits = () => {
		const data = $wholesaleOutletVisitList.map(prepareWholesaleOutletVisitData);
		exportToExcel(data, `All_Wholesale_Outlet_Visits_${new Date().toISOString().split('T')[0]}`);
	};

	// Function to export data to Excel
	const exportToExcel = (data, fileName) => {
		try {
			// Create worksheet
			const worksheet = XLSX.utils.json_to_sheet(data);

			// Set column widths for better readability
			const colWidths = [
				{ wch: 24 }, // Visit ID
				{ wch: 24 }, // Outlet ID
				{ wch: 24 }, // Outlet Name
				{ wch: 20 }, // Outlet Channel
				{ wch: 20 }, // Outlet Category
				{ wch: 24 }, // STL ID
				{ wch: 20 }, // STL Name
				{ wch: 20 }, // Check-in Time
				{ wch: 20 }, // Check-out Time
				{ wch: 15 }, // Is Wholesale Visit
				{ wch: 30 }, // Visit Remarks
				{ wch: 20 }, // Distance From Outlet
				{ wch: 12 }, // Is Off Route
				{ wch: 24 }, // Route ID
				{ wch: 20 }, // Route Name
				{ wch: 12 }, // Latitude
				{ wch: 12 }, // Longitude
				{ wch: 30 }, // Order IDs
				{ wch: 15 } // Is Successful
			];

			// Add column widths for territory hierarchy and STL path
			// Find max levels to determine columns
			const maxTerritoryColumns = data.reduce((max, item) => {
				const territoryColumns = Object.keys(item).filter((key) => key.startsWith('Territory '));
				return Math.max(max, territoryColumns.length);
			}, 0);

			const maxSTLColumns = data.reduce((max, item) => {
				const STLColumns = Object.keys(item).filter((key) => key.startsWith('STL Path '));
				return Math.max(max, STLColumns.length);
			}, 0);

			// Add width for territory columns
			for (let i = 0; i < maxTerritoryColumns; i++) {
				colWidths.push({ wch: 30 });
			}

			// Add width for STL path columns
			for (let i = 0; i < maxSTLColumns; i++) {
				colWidths.push({ wch: 30 });
			}

			worksheet['!cols'] = colWidths;

			// Create workbook and add worksheet
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Outlet Visits');

			// Generate Excel file and trigger download
			XLSX.writeFile(workbook, `${fileName}.xlsx`);

			dispatch('exportSuccess', {
				message: `Successfully exported ${data.length} outlet visit(s)`,
				count: data.length
			});
		} catch (error) {
			console.error('Export error:', error);
			dispatch('exportError', {
				error,
				message: 'Failed to export outlet visits'
			});
		}
	};
</script>

<div class="flex items-center space-x-2">
	<!-- Export Single Visit -->
	{#if selectedWholesaleOutletVisitIds.length === 1}
		<button
			on:click={() => exportSingleWholesaleOutletVisit(selectedWholesaleOutletVisitIds[0])}
			disabled={disabled || $isWholesaleOutletVisitLoading}
			class="flex items-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
		>
			<FileDown size={16} class="mr-2" />
			Export Outlet Visit
		</button>
		<!-- Export Selected Visits -->
	{:else if selectedWholesaleOutletVisitIds.length > 1}
		<button
			on:click={() => exportMultipleWholesaleOutletVisits(selectedWholesaleOutletVisitIds)}
			disabled={disabled || $isWholesaleOutletVisitLoading}
			class="flex items-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
		>
			<FileDown size={16} class="mr-2" />
			Export {selectedWholesaleOutletVisitIds.length} Outlet Visits
		</button>
	{/if}
	<!-- Export All Visits -->
	<button
		on:click={exportAllWholesaleOutletVisits}
		disabled={disabled || $isWholesaleOutletVisitLoading || $wholesaleOutletVisitList.length === 0}
		class="flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
	>
		<FileSpreadsheet size={16} class="mr-2" />
		Export All Outlet Visits
	</button>
</div>
