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

	export let selectedPaymentCollectionIds = [];
	export let paymentCollectionList = [];
	export let isPaymentCollectionLoading = false;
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

	// Helper function to get all unique roles from userPath arrays across all PaymentCollections
	function getAllUserPathRoles(paymentCollections) {
		const roleSet = new Set();
		paymentCollections.forEach((collection) => {
			if (collection.userPath && Array.isArray(collection.userPath)) {
				collection.userPath.forEach((user) => {
					if (user.role) {
						roleSet.add(user.role);
					}
				});
			}
		});
		return Array.from(roleSet);
	}

	// Helper function to prepare PaymentCollection data for export
	function preparePaymentCollectionData(paymentCollections) {
		// Get all unique roles from userPath arrays
		const allRoles = getAllUserPathRoles(paymentCollections);

		return paymentCollections.map((collection) => {
			// Create the base data object with standard fields
			const paymentCollectionData = {
				ID: collection._id,
				'Distributor Name': collection.distributorName,
				Address: collection.address || '',
				'Payment Mode': collection.paymentMode,
				Amount: collection.amount,
				Remarks: collection.remarks,
				paymentPhotoUrl: createAssetUrl(collection.paymentPhotoUrl) || 'N/A',
				'Created Date': formatDate(collection.createdAt),
				'Updated Date': formatDate(collection.updatedAt),
				'Created By': collection.userInfo?.username || '',
				'Creator Role': collection.userInfo?.role || '',
				'Creator Phone': collection.userInfo?.phoneNumber || '',
				'Creator Email': collection.userInfo?.email || ''
			};

			// Add userPath data for each role - now processing an array of users
			if (collection.userPath && Array.isArray(collection.userPath)) {
				// Create a map for quick lookup of users by role
				const userPathMap = {};
				collection.userPath.forEach((user) => {
					if (user.role) {
						userPathMap[user.role] = user;
					}
				});

				// Add a column for each possible role
				allRoles.forEach((role) => {
					const user = userPathMap[role];
					paymentCollectionData[`${role} Name`] = user ? user.username || '' : '';
					paymentCollectionData[`${role} Email`] = user ? user.email || '' : '';
					paymentCollectionData[`${role} Phone`] = user ? user.phoneNumber || '' : '';
				});
			}

			return paymentCollectionData;
		});
	}

	// Set column widths for better readability
	function setColumnWidths(worksheet, paymentCollections) {
		// Count how many columns we need based on userPath roles
		const allRoles = getAllUserPathRoles(paymentCollections);
		const extraColumns = allRoles.length * 3; // 3 columns per role (name, email, phone)

		const columnWidths = [
			{ wch: 24 }, // ID
			{ wch: 25 }, // Distributor Name
			{ wch: 20 }, // Address
			{ wch: 15 }, // Payment Mode
			{ wch: 12 }, // Amount
			{ wch: 25 }, // Remarks,
			{ wch: 30 }, // paymentPhotoUrl
			{ wch: 15 }, // Created Date
			{ wch: 15 }, // Updated Date
			{ wch: 20 }, // Created By
			{ wch: 12 }, // Creator Role
			{ wch: 15 }, // Creator Phone
			{ wch: 25 } // Creator Email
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

	// Export function for a single PaymentCollection record
	async function exportSinglePaymentCollectionRecord(paymentCollectionId) {
		try {
			isExporting = true;

			// Find the PaymentCollection by ID
			const paymentCollection = paymentCollectionList.find((p) => p._id === paymentCollectionId);
			if (!paymentCollection) {
				throw new Error('Payment collection record not found');
			}

			const data = preparePaymentCollectionData([paymentCollection]);
			const worksheet = XLSX.utils.json_to_sheet(data);

			// Apply column widths and styles
			setColumnWidths(worksheet, [paymentCollection]);

			// Create workbook and append the worksheet
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Payment Collection Record');

			// Generate filename with distributor name and date
			const filename = `Payment_Collection_${paymentCollection.distributorName.replace(/\s+/g, '_')}_${formatDate(paymentCollection.createdAt).replace(/\s+/g, '_')}.xlsx`;

			// Write and download the file
			XLSX.writeFile(workbook, filename);

			exportStatus = 'success';
			exportMessage = 'Payment collection record exported successfully';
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

	// Export function for multiple PaymentCollection records
	async function exportMultiplePaymentCollectionRecords(paymentCollectionIds) {
		try {
			isExporting = true;

			// Find all selected PaymentCollections
			const selectedPaymentCollections = paymentCollectionList.filter((p) =>
				paymentCollectionIds.includes(p._id)
			);
			if (selectedPaymentCollections.length === 0) {
				throw new Error('No payment collection records found');
			}

			const data = preparePaymentCollectionData(selectedPaymentCollections);
			const worksheet = XLSX.utils.json_to_sheet(data);

			// Apply column widths and styles
			setColumnWidths(worksheet, selectedPaymentCollections);

			// Create workbook and append the worksheet
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Payment Collection Records');

			// Generate filename with date range
			const currentDate = new Date().toISOString().split('T')[0];
			const filename = `Payment_Collection_Records_${selectedPaymentCollections.length}_items_${currentDate}.xlsx`;

			// Write and download the file
			XLSX.writeFile(workbook, filename);

			exportStatus = 'success';
			exportMessage = `${selectedPaymentCollections.length} payment collection records exported`;
			dispatch('export-complete', { success: true, count: selectedPaymentCollections.length });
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

	// Export all PaymentCollection records
	async function exportAllPaymentCollectionRecords() {
		try {
			isExporting = true;

			if (paymentCollectionList.length === 0) {
				throw new Error('No payment collection records available');
			}

			const data = preparePaymentCollectionData(paymentCollectionList);
			const worksheet = XLSX.utils.json_to_sheet(data);

			// Apply column widths and styles
			setColumnWidths(worksheet, paymentCollectionList);

			// Create workbook and append the worksheet
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'All Payment Collection Records');

			// Generate filename with date
			const currentDate = new Date().toISOString().split('T')[0];
			const filename = `All_Payment_Collection_Records_${currentDate}.xlsx`;

			// Write and download the file
			XLSX.writeFile(workbook, filename);

			exportStatus = 'success';
			exportMessage = `${paymentCollectionList.length} payment collection records exported`;
			dispatch('export-complete', { success: true, count: paymentCollectionList.length });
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
	<!-- Export Single Payment Collection -->
	{#if selectedPaymentCollectionIds.length === 1}
		<button
			on:click={() => exportSinglePaymentCollectionRecord(selectedPaymentCollectionIds[0])}
			disabled={disabled || isPaymentCollectionLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export Payment Collection
			{/if}
		</button>
		<!-- Export Selected Payment Collections -->
	{:else if selectedPaymentCollectionIds.length > 1}
		<button
			on:click={() => exportMultiplePaymentCollectionRecords(selectedPaymentCollectionIds)}
			disabled={disabled || isPaymentCollectionLoading || isExporting}
			class={getButtonClass('primary')}
		>
			{#if isExporting}
				<Loader size={16} class="mr-2 animate-spin" />
				Exporting...
			{:else}
				<FileDown size={16} class="mr-2" />
				Export {selectedPaymentCollectionIds.length} Payment Collections
			{/if}
		</button>
	{/if}

	<!-- Export All Payment Collections -->
	<button
		on:click={exportAllPaymentCollectionRecords}
		disabled={disabled ||
			isPaymentCollectionLoading ||
			paymentCollectionList.length === 0 ||
			isExporting}
		class={getButtonClass('secondary')}
	>
		{#if isExporting}
			<Loader size={16} class="mr-2 animate-spin" />
			Exporting All...
		{:else}
			<FileSpreadsheet size={16} class="mr-2" />
			Export All {paymentCollectionList.length > 0 ? `(${paymentCollectionList.length})` : ''}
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
