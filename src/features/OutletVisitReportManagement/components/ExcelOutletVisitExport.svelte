<script>
	import { createEventDispatcher } from 'svelte';
	import { FileDown, FileSpreadsheet } from 'lucide-svelte';
	import { isOutletVisitLoading, outletVisitList } from '../viewmodels/OutletVisitViewModel';
	import * as XLSX from 'xlsx';

	// Props
	export let selectedOutletVisitIds = [];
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
	const prepareOutletVisitData = (outletVisit) => {
		// Create flat territory hierarchy columns
		const routePath = outletVisit.routePath || [];
		const territoryHierarchy = {};

		routePath.forEach((territory) => {
			territoryHierarchy[`${territory.level}`] = territory.name;
		});

		// Create flat DSE path columns
		const dsePath = outletVisit.dsePath || [];
		const dseHierarchy = {};

		dsePath.forEach((user) => {
			dseHierarchy[`${user.role}`] = user.username;
		});

		// Base information
		return {
			'Visit ID': outletVisit._id,
			'Outlet ID': outletVisit.outletId,
			'Outlet Name': outletVisit.outletName || '',
			'Outlet Channel': outletVisit.outletChannel || '',
			'Outlet Category': outletVisit.outletCategory || '',
			'DSE ID': outletVisit.dseId,
			'DSE Name': outletVisit.dseInfo ? outletVisit.dseInfo.username : '',
			'Check-in Time': formatDateTime(outletVisit.checkInTime),
			'Check-out Time': formatDateTime(outletVisit.checkOutTime),
			'Is Wholesale Visit': outletVisit.isWholesaleVisit ? 'Yes' : 'No',
			'Visit Remarks': outletVisit.visitRemarks || '',
			'Distance From Outlet (metre)': outletVisit.distanceFromOutlet || '',
			'Is Off Route': outletVisit.isOffRoute ? 'Yes' : 'No',
			'Route ID': outletVisit.routeId || '',
			'Route Name': outletVisit.routeInfo ? outletVisit.routeInfo.name : '',
			'Is Successful': isVisitSuccessful(outletVisit) ? 'Yes' : 'No',
			Latitude: outletVisit.location ? outletVisit.location.latitude : '',
			Longitude: outletVisit.location ? outletVisit.location.longitude : '',
			'Order IDs': outletVisit.orderIds ? outletVisit.orderIds.join(', ') : '',
			...territoryHierarchy,
			...dseHierarchy
		};
	};

	// Export a single outlet visit
	const exportSingleOutletVisit = (outletVisitId) => {
		const outletVisit = $outletVisitList.find((visit) => visit._id === outletVisitId);
		if (!outletVisit) return;

		const data = [prepareOutletVisitData(outletVisit)];
		exportToExcel(data, `Outlet_Visit_${outletVisitId}`);
	};

	// Export multiple outlet visits
	const exportMultipleOutletVisits = (outletVisitIds) => {
		const data = outletVisitIds
			.map((id) => $outletVisitList.find((visit) => visit._id === id))
			.filter(Boolean)
			.map(prepareOutletVisitData);

		exportToExcel(data, `Multiple_Outlet_Visits_${new Date().toISOString().split('T')[0]}`);
	};

	// Export all outlet visits
	const exportAllOutletVisits = () => {
		const data = $outletVisitList.map(prepareOutletVisitData);
		exportToExcel(data, `All_Outlet_Visits_${new Date().toISOString().split('T')[0]}`);
	};

	// Function to export data to Excel
	const exportToExcel = (data, fileName) => {
		try {
			// Create worksheet
			const worksheet = XLSX.utils.json_to_sheet(data);

			// Get all column keys from the data for dynamic column sizing
			const allColumns = new Set();
			data.forEach((item) => {
				Object.keys(item).forEach((key) => allColumns.add(key));
			});

			const columnKeys = Array.from(allColumns);

			// Set column widths for better readability
			const colWidths = columnKeys.map((key) => {
				// Determine appropriate column width based on column type
				if (key.includes('ID')) return { wch: 24 };
				if (key.includes('Time')) return { wch: 20 };
				if (key.includes('Name')) return { wch: 20 };
				if (key.includes('Remarks')) return { wch: 30 };
				if (key.includes('Territory') || key.includes('DSE Path')) return { wch: 30 };
				if (key.includes('Order IDs')) return { wch: 30 };
				// Default width for other columns
				return { wch: 15 };
			});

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
	<!-- Export Single OutletVisit -->
	{#if selectedOutletVisitIds.length === 1}
		<button
			on:click={() => exportSingleOutletVisit(selectedOutletVisitIds[0])}
			disabled={disabled || $isOutletVisitLoading}
			class="flex items-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
		>
			<FileDown size={16} class="mr-2" />
			Export Outlet Visit
		</button>
		<!-- Export Selected OutletVisits -->
	{:else if selectedOutletVisitIds.length > 1}
		<button
			on:click={() => exportMultipleOutletVisits(selectedOutletVisitIds)}
			disabled={disabled || $isOutletVisitLoading}
			class="flex items-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
		>
			<FileDown size={16} class="mr-2" />
			Export {selectedOutletVisitIds.length} Outlet Visits
		</button>
	{/if}
	<!-- Export All OutletVisits -->
	<button
		on:click={exportAllOutletVisits}
		disabled={disabled || $isOutletVisitLoading || $outletVisitList.length === 0}
		class="flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
	>
		<FileSpreadsheet size={16} class="mr-2" />
		Export All Outlet Visits
	</button>
</div>
