<script>
	import { createEventDispatcher } from 'svelte';
	import { FileDown, FileSpreadsheet } from 'lucide-svelte';
	import {
		isWholesaleOrderLoading,
		WholesaleOrderList
	} from '../viewmodels/WholesaleOrderManagerViewModel';
	import { browser } from '$app/environment';

	// Lazily import html2pdf only in browser environment
	let html2pdf;
	if (browser) {
		import('html2pdf.js').then((module) => {
			html2pdf = module.default;
		});
	}

	// Props
	export let selectedWholesaleOrderIds = [];
	export let disabled = false;

	const dispatch = createEventDispatcher();

	// ============================
	// FORMATTING UTILITIES
	// ============================

	const formatUtils = {
		// Format date into a readable string
		date: (dateString) => {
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
		},

		// Format currency values consistently
		currency: (value) => {
			if (value === undefined || value === null) return 'N/A';
			return new Intl.NumberFormat('en-IN', {
				minimumFractionDigits: 2,
				maximumFractionDigits: 2
			}).format(value);
		},

		// Format scheme details as a readable string
		schemeDetails: (scheme) => {
			if (!scheme) return 'N/A';

			switch (scheme.type) {
				case 'DISCOUNT':
					return `${scheme.discountType || 'N/A'} ${scheme.discountValue || 0}${
						scheme.discountType === 'PERCENTAGE' ? '%' : ''
					}`;
				case 'QUANTITY':
					return `Buy ${scheme.minQty || 0}, get ${scheme.bonusQty || 0} free`;
				case 'BOGO':
				case 'BUY_X_GET_Y':
					return `Buy ${scheme.buyQuantity || 0}, get ${scheme.getQuantity || 0} free`;
				default:
					return 'Unknown scheme type';
			}
		},

		// Format user hierarchy data for presentation
		userHierarchy: (WholesaleOrder) => {
			if (!WholesaleOrder.stlPath || WholesaleOrder.stlPath.length === 0) {
				return '<div class="no-data">No user hierarchy data available</div>';
			}

			return WholesaleOrder.stlPath
				.map((user) => {
					if (user.role && user.username) {
						return `<div><span class="label">${user.role}:</span> ${user.username}</div>`;
					}
					return '';
				})
				.join('');
		},

		// Format territory hierarchy data for presentation
		territoryHierarchy: (WholesaleOrder) => {
			if (!WholesaleOrder.routePath || WholesaleOrder.routePath.length === 0) {
				return '<div class="no-data">No territory hierarchy data available</div>';
			}

			return WholesaleOrder.routePath
				.map((territory) => {
					if (territory.level && territory.name) {
						return `<div><span class="label">${territory.level}:</span> ${territory.name}</div>`;
					}
					return '';
				})
				.join('');
		},

		// Generate campaign HTML content
		campaignInfo: (item) => {
			let campaignHTML = '';

			if (item.campaignSnapshots && item.campaignSnapshots.length > 0) {
				campaignHTML += '<div class="campaign-header">Applied Campaigns:</div>';

				item.campaignSnapshots.forEach((campaign, index) => {
					campaignHTML += `<div class="campaign-item">${index + 1}. <strong>${
						campaign.name || 'N/A'
					}</strong> (${campaign.code || 'N/A'})</div>`;
					campaignHTML += `<div class="campaign-detail">Type: ${campaign.scheme?.type || 'N/A'}</div>`;
					campaignHTML += `<div class="campaign-detail">Details: ${formatUtils.schemeDetails(
						campaign.scheme
					)}</div>`;
				});
			}

			if (item.isSchemeApplied) {
				campaignHTML += '<div class="scheme-applied">Company Scheme Applied: Yes</div>';
			}

			if (item.manualFreeQuantity > 0) {
				campaignHTML += `<div class="manual-free">Manual Free Qty: ${item.manualFreeQuantity}</div>`;
			}

			return campaignHTML || '<div class="no-data">No campaigns applied</div>';
		}
	};

	// ============================
	// HTML GENERATION
	// ============================

	// Generate CSS styles for the PDF
	function generatePdfStyles() {
		return `
			<style>
				/* Base styles */
				body {
					font-family: 'Segoe UI', Roboto, Helvetica, sans-serif;
					color: #333;
					line-height: 1.5;
				}
				.pdf-container {
					padding: 15px;
					max-width: 100%;
				}
				
				/* Header styles */
				.pdf-header {
					bWholesaleOrder-bottom: 2px solid #3b82f6;
					padding-bottom: 10px;
					margin-bottom: 20px;
				}
				.pdf-header h1 {
					color: #1e40af;
					font-size: 22px;
					margin: 0;
					font-weight: 600;
				}
				.WholesaleOrder-meta {
					display: flex;
					justify-content: space-between;
					font-size: 14px;
					color: #6b7280;
				}
				
				/* Section styles */
				.section {
					margin-bottom: 20px;
				}
				.section-title {
					font-size: 16px;
					font-weight: 600;
					margin: 0 0 10px 0;
					padding-bottom: 5px;
					bWholesaleOrder-bottom: 1px solid #e5e7eb;
					color: #1e40af;
				}
				
				/* Layout */
				.two-column {
					display: flex;
					flex-wrap: wrap;
					gap: 20px;
				}
				.column {
					flex: 1;
					min-width: 250px;
				}
				
				/* Info box */
				.info-box {
					background-color: #f9fafb;
					bWholesaleOrder: 1px solid #e5e7eb;
					bWholesaleOrder-radius: 4px;
					padding: 10px;
					margin-bottom: 15px;
				}
				.info-box div {
					margin-bottom: 5px;
				}
				.label {
					font-weight: 500;
					color: #4b5563;
				}
				.status {
					display: inline-block;
					padding: 2px 8px;
					bWholesaleOrder-radius: 3px;
					font-size: 0.85em;
					font-weight: 500;
				}
				.status-pending { background-color: #fef3c7; color: #92400e; }
				.status-completed { background-color: #d1fae5; color: #065f46; }
				.status-cancelled { background-color: #fee2e2; color: #b91c1c; }
				
				/* Table styles */
				.WholesaleOrder-table {
					width: 100%;
					bWholesaleOrder-collapse: collapse;
					font-size: 14px;
				}
				.WholesaleOrder-table th {
					background-color: #dbeafe;
					color: #1e40af;
					font-weight: 600;
					text-align: left;
					padding: 8px;
					bWholesaleOrder: 1px solid #bfdbfe;
				}
				.WholesaleOrder-table td {
					padding: 8px;
					bWholesaleOrder: 1px solid #e5e7eb;
				}
				.WholesaleOrder-table tr:nth-child(even) td {
					background-color: #f9fafb;
				}
				.text-right {
					text-align: right;
				}
				.text-center {
					text-align: center;
				}
				
				/* Campaign details */
				.campaign-details {
					margin-top: 15px;
				}
				.item-campaign {
					margin-bottom: 15px;
					padding: 12px;
					bWholesaleOrder: 1px solid #e5e7eb;
					bWholesaleOrder-radius: 4px;
					background-color: #f9fafb;
				}
				.campaign-header {
					font-weight: 600;
					margin-bottom: 5px;
					color: #4b5563;
				}
				.campaign-item {
					margin-bottom: 5px;
				}
				.campaign-detail {
					margin-left: 15px;
					font-size: 0.9em;
					color: #6b7280;
				}
				.scheme-applied {
					margin-top: 8px;
					font-weight: 500;
					color: #059669;
				}
				.manual-free {
					color: #6366f1;
					font-weight: 500;
				}
				.no-data {
					font-style: italic;
					color: #9ca3af;
				}
				
				/* Minimize page breaks */
				.minimize-breaks {
					page-break-inside: avoid;
				}
			</style>
		`;
	}

	// Function to generate HTML for a single WholesaleOrder
	function generateWholesaleOrderHTML(WholesaleOrder) {
		// Get status color class
		const getStatusClass = (status) => {
			const statusLower = (status || '').toLowerCase();
			if (statusLower.includes('complete') || statusLower.includes('delivered'))
				return 'status-completed';
			if (statusLower.includes('cancel')) return 'status-cancelled';
			return 'status-pending';
		};

		return `
			<div class="pdf-container">
				<div class="pdf-header">
					<h1>WholesaleOrder #${WholesaleOrder._id}</h1>
					<div class="WholesaleOrder-meta">
						<span>Generated: ${formatUtils.date(new Date())}</span>
						<span>Status: <span class="status ${getStatusClass(WholesaleOrder.status)}">${
							WholesaleOrder.status || 'Unknown'
						}</span></span>
					</div>
				</div>
				
				<div class="two-column">
					<div class="column">
						<div class="section">
							<h2 class="section-title">WholesaleOrder Details</h2>
							<div class="info-box">
								<div><span class="label">Outlet:</span> ${WholesaleOrder.outletName || 'Unknown'}</div>
								<div><span class="label">stl:</span> ${WholesaleOrder.stlName || 'Unknown'}</div>
								<div><span class="label">WholesaleOrder Date:</span> ${formatUtils.date(WholesaleOrder.WholesaleOrderDate)}</div>
								<div><span class="label">Total Amount:</span> ${formatUtils.currency(WholesaleOrder.totalAmount)}</div>
								<div><span class="label">Items Count:</span> ${WholesaleOrder.WholesaleOrderItems?.length || 0}</div>
								<div><span class="label">Is Off Route:</span> ${WholesaleOrder.isOffRoute ? 'Yes' : 'No'}</div>
								<div><span class="label">Route:</span> ${WholesaleOrder.routeName || 'N/A'}</div>
							</div>
						</div>
						
						<div class="section">
							<h2 class="section-title">User Hierarchy</h2>
							<div class="info-box">
								${formatUtils.userHierarchy(WholesaleOrder)}
							</div>
						</div>
					</div>
					
					<div class="column">
						<div class="section">
							<h2 class="section-title">Territory Hierarchy</h2>
							<div class="info-box">
								${formatUtils.territoryHierarchy(WholesaleOrder)}
							</div>
						</div>
					</div>
				</div>
				
				<div class="section minimize-breaks">
					<h2 class="section-title">WholesaleOrder Items</h2>
					<table class="WholesaleOrder-table">
						<thead>
							<tr>
								<th>Product</th>
								<th>SKU</th>
								<th>Category</th>
								<th>Brand</th>
								<th>Sub Brand</th>
								<th class="text-right">Qty</th>
								<th class="text-right">Unit Price</th>
								<th class="text-right">Total</th>
								<th class="text-center">Invoiced</th>
							</tr>
						</thead>
						<tbody>
							${WholesaleOrder.orderItems
								.map(
									(item) => `
								<tr>
									<td>${item.product?.name || 'Unknown Product'}</td>
									<td>${item.product?.sku || 'N/A'}</td>
									<td>${item.product?.category || 'N/A'}</td>
									<td>${item.product?.brand || 'N/A'}</td>
									<td>${item.product?.subBrand || 'N/A'}</td>
									<td class="text-right">${item.quantity || 0}</td>
									<td class="text-right">${formatUtils.currency(item.price || 0)}</td>
									<td class="text-right">${formatUtils.currency(
										(item.price || 0) * (item.chargeableQuantity || item.quantity || 0)
									)}</td>
									<td class="text-center">${item.isInvoiced ? 'Yes' : 'No'}</td>
								</tr>
							`
								)
								.join('')}
						</tbody>
					</table>
				</div>
				
				<div class="section">
					<h2 class="section-title">Campaign Details</h2>
					<div class="campaign-details">
						${WholesaleOrder.orderItems
							.map(
								(item, index) => `
							<div class="item-campaign minimize-breaks">
								<h3 style="margin: 0 0 8px 0; font-size: 15px; font-weight: 500;">
									${index + 1}. ${item.product?.name || 'Unknown Product'} (${item.product?.sku || 'N/A'})
								</h3>
								<div style="display: flex; flex-wrap: wrap; gap: 10px;">
									<div style="flex: 1; min-width: 180px;">
										<div>Quantity: ${item.quantity || 0}</div>
										<div>Chargeable Qty: ${item.chargeableQuantity || item.quantity || 0}</div>
										<div>Unit Price: ${formatUtils.currency(item.price || 0)}</div>
										<div>Total: ${formatUtils.currency(
											(item.price || 0) * (item.chargeableQuantity || item.quantity || 0)
										)}</div>
										${item.batch ? `<div>Batch: ${item.batch}</div>` : ''}
										${item.expiryDate ? `<div>Expiry: ${formatUtils.date(item.expiryDate)}</div>` : ''}
									</div>
									<div style="flex: 2; min-width: 240px;">
										${formatUtils.campaignInfo(item)}
									</div>
								</div>
							</div>
						`
							)
							.join('')}
					</div>
				</div>
			</div>
		`;
	}

	// ============================
	// PDF EXPORT FUNCTIONS
	// ============================

	// Configure html2pdf options for better page management
	function getHtml2PdfOptions(fileName) {
		return {
			margin: [10, 10, 10, 10], // Reduced margins to maximize space
			filename: fileName,
			image: { type: 'jpeg', quality: 0.98 },
			html2canvas: { scale: 1, useCORS: true, logging: true }, // Use scale 1 for compatibility
			jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
			pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
		};
	}

	// Function to export WholesaleOrders as PDF using html2pdf
	async function exportWholesaleOrdersToPDF(WholesaleOrders) {
		if (!WholesaleOrders || WholesaleOrders.length === 0) return;

		// Create a container element for the PDF content
		let container = null;

		try {
			container = document.createElement('div');
			container.style.visibility = 'none';
			document.body.appendChild(container);

			// Generate file name
			const fileName =
				WholesaleOrders.length === 1
					? `WholesaleOrder_${WholesaleOrders[0]._id}_${new Date().toISOString().split('T')[0]}.pdf`
					: `WholesaleOrders_Export_${new Date().toISOString().split('T')[0]}.pdf`;

			// Add global styles first
			let pdfContent = generatePdfStyles();

			// Add each WholesaleOrder with page break between them
			WholesaleOrders.forEach((WholesaleOrder, index) => {
				pdfContent += generateWholesaleOrderHTML(WholesaleOrder);

				// Add page break between WholesaleOrders, except for the last one
				if (index < WholesaleOrders.length - 1) {
					pdfContent += '<div style="page-break-after: always;"></div>';
				}
			});

			// Set the HTML content
			container.innerHTML = pdfContent;

			// Configure html2pdf options
			const options = getHtml2PdfOptions(fileName);

			// Generate and save PDF
			await html2pdf().from(container).set(options).save();

			// Dispatch event
			dispatch('exported', {
				WholesaleOrderId: WholesaleOrders.length === 1 ? WholesaleOrders[0]._id : null,
				WholesaleOrderIds: WholesaleOrders.map((o) => o._id),
				format: 'pdf',
				count: WholesaleOrders.length
			});
		} catch (error) {
			console.error('Error generating PDF:', error);
			alert('Failed to generate PDF. See console for details.');
		} finally {
			// Clean up - remove the container element if it exists
			if (container && document.body.contains(container)) {
				document.body.removeChild(container);
			}
		}
	}

	// ============================
	// EXPORT HANDLER FUNCTIONS
	// ============================

	// Function to export a single WholesaleOrder
	function exportSingleWholesaleOrderPDF(WholesaleOrderId) {
		const WholesaleOrder = $WholesaleOrderList.find((o) => o._id === WholesaleOrderId);
		if (!WholesaleOrder) {
			console.error(`WholesaleOrder with ID ${WholesaleOrderId} not found`);
			return;
		}

		exportWholesaleOrdersToPDF([WholesaleOrder]);
	}

	// Function to export multiple WholesaleOrders
	function exportMultipleWholesaleOrdersPDF(WholesaleOrderIds) {
		if (!WholesaleOrderIds || WholesaleOrderIds.length === 0) return;

		const WholesaleOrdersToExport = $WholesaleOrderList.filter((o) =>
			WholesaleOrderIds.includes(o._id)
		);

		if (WholesaleOrdersToExport.length === 0) {
			console.error('No matching WholesaleOrders found to export');
			return;
		}

		exportWholesaleOrdersToPDF(WholesaleOrdersToExport);
	}

	// Function to export all WholesaleOrders
	function exportAllWholesaleOrdersPDF() {
		if (!$WholesaleOrderList || $WholesaleOrderList.length === 0) {
			console.error('No WholesaleOrders available to export');
			return;
		}

		exportWholesaleOrdersToPDF($WholesaleOrderList);
	}
</script>

<div class="flex items-center space-x-2">
	<!-- Export Single WholesaleOrder as PDF -->
	{#if selectedWholesaleOrderIds.length === 1}
		<button
			on:click={() => exportSingleWholesaleOrderPDF(selectedWholesaleOrderIds[0])}
			disabled={disabled || $isWholesaleOrderLoading}
			class="flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
			title="Export selected WholesaleOrder as PDF"
		>
			<FileDown size={16} class="mr-2" />
			Export as PDF
		</button>
		<!-- Export Selected WholesaleOrders as PDF -->
	{:else if selectedWholesaleOrderIds.length > 1}
		<button
			on:click={() => exportMultipleWholesaleOrdersPDF(selectedWholesaleOrderIds)}
			disabled={disabled || $isWholesaleOrderLoading}
			class="flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
			title="Export selected WholesaleOrders as PDF"
		>
			<FileDown size={16} class="mr-2" />
			Export {selectedWholesaleOrderIds.length} WholesaleOrders (PDF)
		</button>
	{/if}

	<!-- Export All WholesaleOrders as PDF -->
	<button
		on:click={exportAllWholesaleOrdersPDF}
		disabled={disabled || $isWholesaleOrderLoading || $WholesaleOrderList.length === 0}
		class="flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
		title="Export all WholesaleOrders as PDF"
	>
		<FileSpreadsheet size={16} class="mr-2" />
		Export All (PDF)
	</button>
</div>
