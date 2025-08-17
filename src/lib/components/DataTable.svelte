
<script lang="ts">
	import LoadingSpinner from './LoadingSpinner.svelte';
	import NoDataFound from './DataNotFound.svelte';
	import { FileArchive } from 'lucide-svelte';

	// Types
	interface Action {
		id: string;
		icon?: any;
		label?: string;
		onClick: (row: any) => void;
		disabled?: boolean | ((row: any) => boolean);
		variant?: 'default' | 'primary' | 'danger';
	}

	interface Column {
		key: string;
		label: string;
		sortable?: boolean;
		render?: (value: any, row: any) => string;
	}

	// Color scheme type for better typing
	type ColorScheme = 'blue' | 'gray' | 'green' | 'purple';
	type TableVariant = 'default' | 'bordered' | 'striped' | 'compact';
	type BorderStyle = 'minimal' | 'solid' | 'none';
	type RowStyle = 'plain' | 'alternate' | 'hover-highlight';
	type Density = 'default' | 'comfortable' | 'compact';
	type SortDirection = 'asc' | 'desc';

	// Props
	export let data: any[] = [];
	export let columns: Column[] = [];
	export let excludeColumns: string[] = [];
	export let actions: Action[] = [];
	export let selectable = false;
	export let loading = false;
	export let rowActions = true;
	export let onRowClick = (row: any) => {};

	// Styling props
	export let variant: TableVariant = 'default';
	export let highlightColumns: string[] = [];
	export let colorScheme: ColorScheme = 'blue';
	export let borderStyle: BorderStyle = 'minimal';
	export let rowStyle: RowStyle = 'plain';
	export let density: Density = 'default';

	// State
	let sortKey: string | null = null;
	let sortDirection: SortDirection = 'asc';

	// Style maps
	const colorMap = {
		blue: {
			border: 'border-blue-200',
			divide: 'divide-blue-100',
			text: 'text-blue-600',
			bg: 'bg-blue-50',
			hover: 'hover:bg-blue-50'
		},
		gray: {
			border: 'border-gray-200',
			divide: 'divide-gray-100',
			text: 'text-gray-600',
			bg: 'bg-gray-50',
			hover: 'hover:bg-gray-50'
		},
		green: {
			border: 'border-green-200',
			divide: 'divide-green-100',
			text: 'text-green-600',
			bg: 'bg-green-50',
			hover: 'hover:bg-green-50'
		},
		purple: {
			border: 'border-purple-200',
			divide: 'divide-purple-100',
			text: 'text-purple-600',
			bg: 'bg-purple-50',
			hover: 'hover:bg-purple-50'
		}
	};

	const densityClasses = {
		default: 'px-6 py-4',
		comfortable: 'px-8 py-5',
		compact: 'px-4 py-3'
	};

	const variantStyles = {
		default: {
			table: 'bg-white/90',
			header: 'bg-gradient-to-r'
		},
		bordered: {
			table: 'bg-white/95 divide-y-2',
			header: 'bg-opacity-90'
		},
		striped: {
			table: 'bg-white/90 divide-y',
			header: 'bg-opacity-90'
		},
		compact: {
			table: 'bg-white/90 divide-y',
			header: 'bg-opacity-90'
		}
	};

	// Derived state
	$: inferredColumns = columns.length > 0
		? columns
		: data.length > 0
			? Object.keys(data[0])
					.filter((key) => !excludeColumns.includes(key))
					.map((key) => ({
						key,
						label: key.charAt(0).toUpperCase() + key.slice(1),
						sortable: false
					}))
			: [];

	// Methods - Action handling
	function handleActionClick(action: Action, row: any, event: MouseEvent) {
		event.stopPropagation();
		if (!isActionDisabled(action, row)) {
			action.onClick(row);
		}
	}

	function handleRowClick(row: any, event: MouseEvent) {
		event.stopPropagation();
		onRowClick(row);
	}

	function isActionDisabled(action: Action, row: any): boolean {
		return typeof action.disabled === 'function' ? action.disabled(row) : !!action.disabled;
	}

	// Style utility functions
	function getActionButtonClasses(action: Action): string {
		const variants = {
			default: `text-${colorScheme}-600 hover:bg-${colorScheme}-50`,
			primary: `text-${colorScheme}-600 hover:bg-${colorScheme}-100`,
			danger: 'text-red-600 hover:bg-red-50'
		};

		return `
      rounded-full p-2
      ${variants[action.variant || 'default']}
      transition-all duration-200
      hover:shadow-sm
      focus:ring-2 focus:ring-${colorScheme}-500/20 focus:outline-none
      disabled:opacity-50 disabled:cursor-not-allowed
    `;
	}

	function getColorClass(type: keyof typeof colorMap.blue): string {
		return colorMap[colorScheme]?.[type] || colorMap.blue[type];
	}

	function getHeaderCellClasses(isAction = false): string {
		const baseClasses = 'text-left text-xs font-semibold tracking-wider whitespace-nowrap';
		return `
      ${baseClasses}
      ${densityClasses[density]}
      ${isAction ? 'sticky right-0 bg-white' : ''}
    `;
	}

	function getBodyCellClasses(isAction = false): string {
		const baseClasses = 'text-sm font-medium whitespace-nowrap';
		return `
      ${baseClasses}
      ${densityClasses[density]}
      ${isAction ? 'sticky right-0' : ''}
    `;
	}

	function getHeaderBackgroundClass(): string {
		if (variant === 'default') {
			return `from-${colorScheme}-50/80 to-${colorScheme}-100/50`;
		}
		return `bg-${colorScheme}-50/90`;
	}

	function getHighlightClass(): string {
		return `font-semibold text-${colorScheme}-700`;
	}

	function getRowClasses(index: number): string {
		const alternateClass = rowStyle === 'alternate' && index % 2 
			? `bg-${colorScheme}-50/50` 
			: '';
		
		const hoverClass = rowStyle === 'hover-highlight' 
			? `hover:bg-${colorScheme}-50/70` 
			: '';
		
		return `transition-all duration-200 ${alternateClass} ${hoverClass}`;
	}
</script>

<div class="flex h-full flex-col">
	<div class={`
		relative overflow-hidden rounded-xl backdrop-blur-sm
		${borderStyle === 'solid' ? 'border-2' : borderStyle === 'minimal' ? 'border' : ''}
		${getColorClass('border')}
		${variantStyles[variant].table}
		shadow-xl
	`}>
		<div class="overflow-x-auto">
			<div class="max-h-[600px] overflow-y-auto">
				<table class={`
					min-w-full table-auto
					${variant === 'bordered' ? 'divide-y-2' : 'divide-y'}
					${getColorClass('divide')}
				`}>
					<!-- Header -->
					<thead class={`
						sticky top-0 z-10
						${variantStyles[variant].header}
						${getHeaderBackgroundClass()}
					`}>
						<tr>
							{#if selectable}
								<th class={getHeaderCellClasses()}>
									<input type="checkbox" class={`
										rounded-md border-${colorScheme}-200 shadow-sm
										transition-all duration-200
										checked:bg-${colorScheme}-600
										hover:border-${colorScheme}-400
									`} />
								</th>
							{/if}

							{#each inferredColumns as column}
								<th class={`
									${getHeaderCellClasses()}
									${highlightColumns.includes(column.key) ? getHighlightClass() : ''}
								`}>
									<div class="flex items-center">
										{column.label}
										{#if column.sortable && sortKey === column.key}
											<span class={getColorClass('text')}>
												{sortDirection === 'asc' ? '↑' : '↓'}
											</span>
										{/if}
									</div>
								</th>
							{/each}

							{#if data.length > 0 && rowActions && actions.length > 0}
								<th class={getHeaderCellClasses(true)}>Actions</th>
							{/if}
						</tr>
					</thead>

					<!-- Body -->
					<tbody class={`
						${variant === 'bordered' ? 'divide-y-2' : 'divide-y'}
						${getColorClass('divide')}
					`}>
						{#if loading}
							<tr>
								<td 
									colspan={rowActions && actions.length > 0 ? inferredColumns.length + 1 : inferredColumns.length}
									class="px-6 py-12 text-center"
								>
									<div class="flex h-full w-full items-center justify-center">
										<div class={`text-${colorScheme}-500`}>
											<LoadingSpinner />
										</div>
									</div>
								</td>
							</tr>
						{:else if data.length === 0}
							<tr>
								<td 
									colspan={rowActions && actions.length > 0 ? inferredColumns.length + 1 : inferredColumns.length}
									class="px-6 py-8 text-center text-sm text-gray-500"
								>
									<NoDataFound variant="glass" icon={FileArchive} />
								</td>
							</tr>
						{:else}
							{#each data as row, i}
								<tr 
									on:click={(event) => handleRowClick(row, event)}
									class={getRowClasses(i)}
								>
									{#if selectable}
										<td class={getBodyCellClasses()}>
											<input type="checkbox" class={`
												rounded-md border-${colorScheme}-200 shadow-sm
												transition-all duration-200
												checked:bg-${colorScheme}-600
												hover:border-${colorScheme}-400
											`} />
										</td>
									{/if}

									{#each inferredColumns as column}
										<td class={`
											${getBodyCellClasses()}
											${highlightColumns.includes(column.key) ? getHighlightClass() : ''}
										`}>
											{#if column.render}
												{@html column.render(row[column.key], row)}
											{:else}
												{row[column.key]}
											{/if}
										</td>
									{/each}

									{#if rowActions && actions.length > 0}
										<td class="sticky right-0 bg-white px-6 py-4 text-right text-sm font-medium whitespace-nowrap">
											<div class="flex justify-end space-x-2">
												{#each actions as action}
													<button
														type="button"
														class={getActionButtonClasses(action)}
														disabled={isActionDisabled(action, row)}
														title={action.label}
														on:click={(e) => handleActionClick(action, row, e)}
													>
														{#if action.icon}
															<svelte:component this={action.icon} class="h-5 w-5" />
														{/if}
													</button>
												{/each}
											</div>
										</td>
									{/if}
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>
		</div>
	</div>
</div>

<style>
	/* Custom scrollbar styling */
	:global(.overflow-y-auto)::-webkit-scrollbar,
	:global(.overflow-x-auto)::-webkit-scrollbar {
		width: 8px;
		height: 8px;
	}

	:global(.overflow-y-auto)::-webkit-scrollbar-track,
	:global(.overflow-x-auto)::-webkit-scrollbar-track {
		background: #f1f1f1;
		border-radius: 4px;
	}

	:global(.overflow-y-auto)::-webkit-scrollbar-thumb,
	:global(.overflow-x-auto)::-webkit-scrollbar-thumb {
		background: #c1c1c1;
		border-radius: 4px;
	}

	:global(.overflow-y-auto)::-webkit-scrollbar-thumb:hover,
	:global(.overflow-x-auto)::-webkit-scrollbar-thumb:hover {
		background: #a1a1a1;
	}

	/* For Firefox */
	:global(.overflow-y-auto),
	:global(.overflow-x-auto) {
		scrollbar-width: thin;
		scrollbar-color: #c1c1c1 #f1f1f1;
	}

	/* Row hover effect */
	tr {
		position: relative;
		cursor: pointer;
	}

	tr::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		pointer-events: none;
		transition: all 0.2s ease;
	}

	tr:hover::after {
		background-color: rgba(0, 0, 0, 0.02);
	}
</style>