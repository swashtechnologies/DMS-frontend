<script>
	import { onMount } from 'svelte';
	import { Download, FileSpreadsheet, Layers, List } from 'lucide-svelte';
	import * as XLSX from 'xlsx';
	import { territories } from '../viewmodels/TerritoryManagerViewModel';

	// Export options
	let exportOptions = [
		{
			id: 'dump',
			title: 'Simple Dump',
			description: 'Export all territories as a flat list',
			icon: List
		},
		{
			id: 'hierarchical',
			title: 'Hierarchical Export',
			description: 'Export territories in a parent-child structure',
			icon: Layers
		}
	];
	
	let isExporting = false;

	// Function to create hierarchical structure from flat list
	function buildHierarchy(items) {
		// Create a map of id to territory with children array
		const territoryMap = {};
		items.forEach(territory => {
			territoryMap[territory._id] = {
				...territory,
				children: []
			};
		});

		// Identify root items and build the tree
		const rootItems = [];
		items.forEach(territory => {
			const parentId = territory.parentTerritoryId;
			if (!parentId) {
				// No parent, this is a root node
				rootItems.push(territoryMap[territory._id]);
			} else if (territoryMap[parentId]) {
				// Has parent, add as child to parent
				territoryMap[parentId].children.push(territoryMap[territory._id]);
			} else {
				// Parent doesn't exist in our data, treat as root
				rootItems.push(territoryMap[territory._id]);
			}
		});

		return rootItems;
	}

	// Function to flatten hierarchical structure for Excel
	function flattenHierarchy(items, depth = 0, result = []) {
		items.forEach(item => {
			// Create a record with indentation in name based on depth
			const record = {
				...item,
				name: '  '.repeat(depth) + item.name,
				children: undefined // Remove children property to avoid circular references
			};
			result.push(record);

			// Process children recursively
			if (item.children && item.children.length > 0) {
				flattenHierarchy(item.children, depth + 1, result);
			}
		});
		return result;
	}

	// Export function
	async function exportTerritories(type) {
		isExporting = true;
		
		try {
			let dataToExport;
			let filename;

			if (type === 'dump') {
				// Simple dump - export all territories as is
				dataToExport = $territories.map(t => ({
					_id: t._id,
					name: t.name,
					level: t.level,
					parentTerritoryId: t.parentTerritoryId || ''
				}));
				filename = 'territories_dump.xlsx';
			} else if (type === 'hierarchical') {
				// Create hierarchical structure
				const hierarchy = buildHierarchy($territories);
				// Flatten hierarchy for Excel with indentation
				dataToExport = flattenHierarchy(hierarchy);
				filename = 'territories_hierarchical.xlsx';
			}

			// Create workbook
			const workbook = XLSX.utils.book_new();
			const worksheet = XLSX.utils.json_to_sheet(dataToExport);
			
			// Add worksheet to workbook
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Territories');
			
			// Write to file and trigger download
			XLSX.writeFile(workbook, filename);
		} catch (error) {
			console.error('Export failed:', error);
			alert('Export failed. Please try again.');
		} finally {
			isExporting = false;
		}
	}
</script>

<div class="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-5 shadow-sm transition-all hover:shadow-md">
	<div class="mb-4 flex items-center">
		<FileSpreadsheet class="mr-2 h-5 w-5 text-blue-600" />
		<h3 class="text-lg font-semibold text-gray-900">Export Territories</h3>
	</div>
	
	<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
		{#each exportOptions as option}
			<div class="flex flex-col rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition-all hover:shadow-md">
				<div class="mb-3 flex items-center">
					<svelte:component this={option.icon} class="mr-2 h-5 w-5 text-blue-600" />
					<h4 class="text-md font-medium text-gray-900">{option.title}</h4>
				</div>
				<p class="mb-4 text-sm text-gray-600">{option.description}</p>
				<button
					on:click={() => exportTerritories(option.id)}
					disabled={isExporting}
					class="mt-auto inline-flex items-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:opacity-70"
				>
					{#if isExporting}
						<div class="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
						Exporting...
					{:else}
						<Download class="mr-1.5 h-4 w-4" />
						Export
					{/if}
				</button>
			</div>
		{/each}
	</div>
</div>