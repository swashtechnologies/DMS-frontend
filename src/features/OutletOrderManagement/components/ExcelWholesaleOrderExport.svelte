<script>
	import { createEventDispatcher } from 'svelte';
	import { FileDown, FileSpreadsheet } from 'lucide-svelte';
	import {
		isWholesaleOrderLoading,
		WholesaleOrderList
	} from '../viewmodels/WholesaleOrderManagerViewModel';
	import * as XLSX from 'xlsx';

	// Props
	export let selectedWholesaleOrderIds = [];
	export let disabled = false;

	const dispatch = createEventDispatcher();

	// ============================
	// HELPER FUNCTIONS
	// ============================

	// Function to format date for Excel
	function formatDate(dateString) {
		if (!dateString) return 'N/A';
		try {
			const date = new Date(dateString);
			if (isNaN(date.getTime())) return 'Invalid Date';
			return date.toLocaleDateString('en-US', {
				year: 'numeric',
				month: 'short',
				day: 'numeric',
				hour: '2-digit',
				minute: '2-digit'
			});
		} catch (e) {
			return 'Invalid Date';
		}
	}

	// Helper function to apply cell styles to the first row (headers)
	function styleHeaders(worksheet) {
		if (!worksheet['!ref']) return;

		const range = XLSX.utils.decode_range(worksheet['!ref']);
		for (let col = range.s.c; col <= range.e.c; col++) {
			const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
			if (!worksheet[cellAddress]) continue;

			worksheet[cellAddress].s = {
				font: { bold: true, color: { rgb: '000000' } },
				fill: { fgColor: { rgb: 'E6F2FF' } }, // Light blue background
				alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
				border: {
					top: { style: 'thin', color: { auto: 1 } },
					bottom: { style: 'thin', color: { auto: 1 } },
					left: { style: 'thin', color: { auto: 1 } },
					right: { style: 'thin', color: { auto: 1 } }
				}
			};
		}
	}

	// Format numeric columns as currency
	function formatCurrencyColumns(worksheet, columnIndices) {
		if (!worksheet['!ref']) return;

		const range = XLSX.utils.decode_range(worksheet['!ref']);
		for (let row = 1; row <= range.e.r; row++) {
			columnIndices.forEach((colIndex) => {
				const cellAddress = XLSX.utils.encode_cell({ r: row, c: colIndex });
				if (worksheet[cellAddress]) {
					// Format as Indian Rupees
					worksheet[cellAddress].z = '#,##0.00';
				}
			});
		}
	}

	// Function to format user hierarchy data for an WholesaleOrder
	function formatUserHierarchyData(wholesaleOrder) {
		const hierarchyData = {};

		// Check if stlPath exists and has data
		if (wholesaleOrder.stlPath && wholesaleOrder.stlPath.length > 0) {
			// Process each user in the path
			wholesaleOrder.stlPath.forEach((user) => {
				if (user.role && user.username) {
					hierarchyData[user.role] = user.username;
				}
			});
		}

		return hierarchyData;
	}

	// Function to format territory hierarchy data for an WholesaleOrder
	function formatTerritoryHierarchyData(wholesaleOrder) {
		const hierarchyData = {};

		// Check if routePath exists and has data
		if (wholesaleOrder.routePath && wholesaleOrder.routePath.length > 0) {
			wholesaleOrder.routePath.forEach((territory) => {
				if (territory.level && territory.name) {
					hierarchyData[territory.level] = territory.name;
				}
			});
		}

		return hierarchyData;
	}

	// Helper function to format scheme details as a string
	function formatSchemeDetails(scheme) {
		if (!scheme) return 'N/A';

		switch (scheme.type) {
			case 'DISCOUNT':
				return `${scheme.discountType || 'N/A'} ${scheme.discountValue || 0}${scheme.discountType === 'PERCENTAGE' ? '%' : ''}`;
			case 'QUANTITY':
				return `Buy ${scheme.minQty || 0}, get ${scheme.bonusQty || 0} free`;
			case 'BOGO':
			case 'BUY_X_GET_Y':
				return `Buy ${scheme.buyQuantity || 0}, get ${scheme.getQuantity || 0} free`;
			default:
				return 'Unknown scheme type';
		}
	}

	// Function to format campaign details
	function formatCampaignDetails(item) {
		const campaignDetails = {};

		if (item.campaignSnapshots && item.campaignSnapshots.length > 0) {
			// Get the first campaign for basic info
			const firstCampaign = item.campaignSnapshots[0];
			campaignDetails['Campaign Applied'] = item.isCampaignApplied ? 'Yes' : 'No';
			campaignDetails['Campaign Name'] = firstCampaign.name || 'N/A';
			campaignDetails['Campaign Code'] = firstCampaign.code || 'N/A';
			campaignDetails['Campaign Start'] = formatDate(firstCampaign.startDate);
			campaignDetails['Campaign End'] = formatDate(firstCampaign.endDate);

			// Format scheme details based on type
			if (firstCampaign.scheme) {
				campaignDetails['Scheme Type'] = firstCampaign.scheme.type || 'N/A';

				switch (firstCampaign.scheme.type) {
					case 'DISCOUNT':
						campaignDetails['Discount Type'] = firstCampaign.scheme.discountType || 'N/A';
						campaignDetails['Discount Value'] = firstCampaign.scheme.discountValue || 0;
						break;
					case 'QUANTITY':
						campaignDetails['Min Quantity'] = firstCampaign.scheme.minQty || 0;
						campaignDetails['Bonus Quantity'] = firstCampaign.scheme.bonusQty || 0;
						break;
					case 'BOGO':
					case 'BUY_X_GET_Y':
						campaignDetails['Buy Quantity'] = firstCampaign.scheme.buyQuantity || 0;
						campaignDetails['Get Quantity'] = firstCampaign.scheme.getQuantity || 0;
						break;
				}
			}

			// If there are multiple campaigns, add a note about it
			if (item.campaignSnapshots.length > 1) {
				campaignDetails['Additional Campaigns'] = `${item.campaignSnapshots.length - 1} more`;
			}
		} else {
			campaignDetails['Campaign Applied'] = 'No';
		}

		// Add info about company schemes
		campaignDetails['Company Scheme Applied'] = item.isSchemeApplied ? 'Yes' : 'No';

		// Add info about manual free quantity
		if (item.manualFreeQuantity > 0) {
			campaignDetails['Manual Free Qty'] = item.manualFreeQuantity;
		}

		// Add chargeable quantity
		campaignDetails['Chargeable Qty'] = item.chargeableQuantity || item.quantity;

		return campaignDetails;
	}

	// ============================
	// WORKSHEET CREATION FUNCTIONS
	// ============================

	// Create order summary worksheet
	function createOrderSummaryWorksheet(orders) {
		const summaryData = orders.map((order) => {
			const userHierarchyData = formatUserHierarchyData(order);
			const territoryHierarchyData = formatTerritoryHierarchyData(order);

			return {
				'Wholesale Order ID': order._id,
				Outlet: order.outletName || 'Unknown',
				STL: order.stlName || 'Unknown',
				Status: order.status,
				'Wholesale Order Date': formatDate(order.orderDate),
				'Total Amount': order.totalAmount,
				'Items Count': order.orderItems?.length || 0,
				'Is Off Route': order.isOffRoute ? 'Yes' : 'No',
				Route: order.routeName || 'N/A',
				...userHierarchyData,
				...territoryHierarchyData
			};
		});

		const worksheet = XLSX.utils.json_to_sheet(summaryData);

		// Set column widths
		const columnWidths = [
			{ wch: 30 }, // WholesaleOrder ID
			{ wch: 25 }, // Outlet
			{ wch: 20 }, // STL
			{ wch: 15 }, // Status
			{ wch: 20 }, // WholesaleOrder Date
			{ wch: 15 }, // Total Amount
			{ wch: 15 }, // Items Count
			{ wch: 15 }, // Is Off Route
			{ wch: 20 } // Route
		];

		// Add widths for hierarchy columns
		if (summaryData.length > 0) {
			const hierarchyKeys = Object.keys(summaryData[0]).slice(9);
			hierarchyKeys.forEach(() => columnWidths.push({ wch: 25 }));
		}

		worksheet['!cols'] = columnWidths;

		// Format currency column
		formatCurrencyColumns(worksheet, [5]); // Total Amount column

		return worksheet;
	}

	// Create items worksheet
	function createItemsWorksheet(orders) {
		const itemsData = [];

		orders.forEach((order) => {
			const userHierarchyData = formatUserHierarchyData(order);
			const territoryHierarchyData = formatTerritoryHierarchyData(order);

			order.orderItems.forEach((item) => {
				const campaignDetails = formatCampaignDetails(item);

				itemsData.push({
					'Wholesale Order ID': order._id,
					'Wholesale Order Date': formatDate(order.orderDate),
					Outlet: order.outletName || 'Unknown',
					Route: order.routeName || 'N/A',
					Product: item.product?.name || 'Unknown Product',
					SKU: item.product?.sku || 'N/A',
					'Category': item.product?.category || 'N/A',
					'Brand': item.product?.brand || 'N/A',
					'Sub Brand': item.product?.subBrand || 'N/A',
					'Quantity' : item.quantity || 0,
					'Invoiced Quantity': item.invoicedQuantity || 0,
					'Unit Price': item.price || 0,
					'Total Price': (item.price || 0) * (item.chargeableQuantity || item.quantity || 0) * 1.13,
					Batch: item.batch || 'N/A',
					'Expiry Date': formatDate(item.expiryDate),
					'Fully Invoiced': item.isInvoiced ? 'Yes' : 'No',
					...campaignDetails,
					...userHierarchyData,
					STL: order.stlName,
					...territoryHierarchyData
				});
			});
		});

		const worksheet = XLSX.utils.json_to_sheet(itemsData);

		// Set column widths
		const columnWidths = [
			{ wch: 30 }, // WholesaleOrder ID,
			{ wch: 20 }, // WholesaleOrder Date
			{ wch: 25 }, // Outlet
			{ wch: 20 }, // Route
			{ wch: 35 }, // Product
			{ wch: 20 }, // SKU,
			{ wch: 25 }, // Category,
			{ wch: 25 }, // Brand,
			{ wch: 25 }, // Sub Brand
			{ wch: 12 }, // Quantity
			{ wch: 20 }, // Invoiced Quantity
			{ wch: 15 }, // Unit Price
			{ wch: 15 }, // Total Price
			{ wch: 15 }, // Batch
			{ wch: 20 }, // Expiry Date
			{ wch: 15 }, // Fully Invoiced
			{ wch: 15 } // First campaign field
		];

		// Add widths for remaining columns
		if (itemsData.length > 0) {
			const remainingKeys = Object.keys(itemsData[0]).slice(13);
			remainingKeys.forEach(() => columnWidths.push({ wch: 25 }));
		}

		worksheet['!cols'] = columnWidths;

		// Format currency columns
		formatCurrencyColumns(worksheet, [7, 8]); // Unit Price and Total Price columns

		return worksheet;
	}

	// Create campaigns worksheet
	function createCampaignsWorksheet(orders) {
		const campaignsData = [];

		orders.forEach((order) => {
			order.orderItems.forEach((item) => {
				if (item.campaignSnapshots && item.campaignSnapshots.length > 0) {
					item.campaignSnapshots.forEach((campaign) => {
						campaignsData.push({
							'WholesaleOrder ID': order._id,
							Outlet: order.outletName || 'Unknown',
							Product: item.product?.name || 'Unknown Product',
							SKU: item.product?.sku || 'N/A',
							'Campaign Name': campaign.name || 'N/A',
							'Campaign Code': campaign.code || 'N/A',
							Description: campaign.description || 'N/A',
							'Start Date': formatDate(campaign.startDate),
							'End Date': formatDate(campaign.endDate),
							'Scheme Type': campaign.scheme?.type || 'N/A',
							'Scheme Details': formatSchemeDetails(campaign.scheme)
						});
					});
				}
			});
		});

		if (campaignsData.length === 0) {
			return null;
		}

		const worksheet = XLSX.utils.json_to_sheet(campaignsData);

		// Set column widths
		worksheet['!cols'] = [
			{ wch: 30 }, // WholesaleOrder ID
			{ wch: 25 }, // Outlet
			{ wch: 35 }, // Product
			{ wch: 20 }, // SKU
			{ wch: 25 }, // Campaign Name
			{ wch: 20 }, // Campaign Code
			{ wch: 30 }, // Description
			{ wch: 20 }, // Start Date
			{ wch: 20 }, // End Date
			{ wch: 15 }, // Scheme Type
			{ wch: 40 } // Scheme Details
		];

		return worksheet;
	}

	// Create user hierarchy worksheet
	function createUserHierarchyWorksheet(orders) {
		const userHierarchyData = orders.map((order) => {
			return {
				'WholesaleOrder ID': order._id,
				STL: order.stlName || 'Unknown',
				...formatUserHierarchyData(order)
			};
		});

		const worksheet = XLSX.utils.json_to_sheet(userHierarchyData);

		// Set column widths
		const columnWidths = [
			{ wch: 30 }, // WholesaleOrder ID
			{ wch: 25 } // STL
		];

		// Add widths for role columns
		if (userHierarchyData.length > 0) {
			const roleKeys = Object.keys(userHierarchyData[0]).slice(2);
			roleKeys.forEach(() => columnWidths.push({ wch: 25 }));
		}

		worksheet['!cols'] = columnWidths;

		return worksheet;
	}

	// Create territory hierarchy worksheet
	function createTerritoryHierarchyWorksheet(orders) {
		const territoryHierarchyData = orders.map((order) => {
			return {
				'WholesaleOrder ID': order._id,
				Route: order.routeName || 'N/A',
				...formatTerritoryHierarchyData(order)
			};
		});

		const worksheet = XLSX.utils.json_to_sheet(territoryHierarchyData);

		// Set column widths
		const columnWidths = [
			{ wch: 30 }, // WholesaleOrder ID
			{ wch: 25 } // Route
		];

		// Add widths for territory level columns
		if (territoryHierarchyData.length > 0) {
			const levelKeys = Object.keys(territoryHierarchyData[0]).slice(2);
			levelKeys.forEach(() => columnWidths.push({ wch: 25 }));
		}

		worksheet['!cols'] = columnWidths;

		return worksheet;
	}

	// ============================
	// MAIN EXPORT FUNCTIONS
	// ============================

	// Core export function that handles all export types
	function exportWholesaleOrders(orders) {
		if (!orders || orders.length === 0) return;

		// Create workbook
		const workbook = XLSX.utils.book_new();

		// Create and add all worksheets
		const worksheets = {
			summary: createOrderSummaryWorksheet(orders),
			items: createItemsWorksheet(orders),
			campaigns: createCampaignsWorksheet(orders),
			userHierarchy: createUserHierarchyWorksheet(orders),
			territoryHierarchy: createTerritoryHierarchyWorksheet(orders)
		};

		// Apply styling to all worksheets
		Object.values(worksheets).forEach((ws) => {
			if (ws) styleHeaders(ws);
		});

		// Add worksheets to workbook
		XLSX.utils.book_append_sheet(workbook, worksheets.summary, 'WholesaleOrders Summary');
		XLSX.utils.book_append_sheet(workbook, worksheets.items, 'All Items');
		if (worksheets.campaigns) {
			XLSX.utils.book_append_sheet(workbook, worksheets.campaigns, 'All Campaigns');
		}
		XLSX.utils.book_append_sheet(workbook, worksheets.userHierarchy, 'User Hierarchy');
		XLSX.utils.book_append_sheet(workbook, worksheets.territoryHierarchy, 'Territory Hierarchy');

		// Generate filename
		let fileName;
		if (orders.length === 1) {
			fileName = `WholesaleOrder_${orders[0]._id}_${new Date().toISOString().split('T')[0]}.xlsx`;
		} else {
			fileName = `WholesaleOrders_Export_${new Date().toISOString().split('T')[0]}.xlsx`;
		}

		// Export workbook
		XLSX.writeFile(workbook, fileName);

		// Dispatch event
		if (orders.length === 1) {
			dispatch('exported', { WholesaleOrderId: orders[0]._id });
		} else {
			dispatch('exported', { WholesaleOrderIds: orders.map((o) => o._id) });
		}
	}

	// Function to export a single WholesaleOrder
	function exportSingleWholesaleOrder(wholesaleOrderId) {
		const order = $WholesaleOrderList.find((o) => o._id === wholesaleOrderId);
		if (!order) return;

		exportWholesaleOrders([order]);
	}

	// Function to export multiple WholesaleOrders
	function exportMultipleWholesaleOrders(wholesaleOrderIds) {
		if (!wholesaleOrderIds || wholesaleOrderIds.length === 0) return;

		const ordersToExport = $WholesaleOrderList.filter((o) => wholesaleOrderIds.includes(o._id));

		if (ordersToExport.length === 0) return;

		exportWholesaleOrders(ordersToExport);
	}

	// Function to export all WholesaleOrders
	function exportAllWholesaleOrders() {
		if (!$WholesaleOrderList || $WholesaleOrderList.length === 0) return;

		exportWholesaleOrders($WholesaleOrderList);
	}
</script>

<div class="flex items-center space-x-2">
	<!-- Export Single WholesaleOrder -->
	{#if selectedWholesaleOrderIds.length === 1}
		<button
			on:click={() => exportSingleWholesaleOrder(selectedWholesaleOrderIds[0])}
			disabled={disabled || $isWholesaleOrderLoading}
			class="flex items-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
		>
			<FileDown size={16} class="mr-2" />
			Export WholesaleOrder (Excel)
		</button>
		<!-- Export Selected WholesaleOrders -->
	{:else if selectedWholesaleOrderIds.length > 1}
		<button
			on:click={() => exportMultipleWholesaleOrders(selectedWholesaleOrderIds)}
			disabled={disabled || $isWholesaleOrderLoading}
			class="flex items-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
		>
			<FileDown size={16} class="mr-2" />
			Export {selectedWholesaleOrderIds.length} WholesaleOrders (Excel)
		</button>
	{/if}

	<!-- Export All WholesaleOrders -->
	<button
		on:click={exportAllWholesaleOrders}
		disabled={disabled || $isWholesaleOrderLoading || $WholesaleOrderList.length === 0}
		class="flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
	>
		<FileSpreadsheet size={16} class="mr-2" />
		Export All WholesaleOrders (Excel)
	</button>
</div>
