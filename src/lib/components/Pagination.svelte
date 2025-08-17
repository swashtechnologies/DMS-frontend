<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-svelte';

	interface PaginationData {
		page: number;
		limit: number;
		totalCount: number;
		totalPages: number;
	}

	export let pagination: PaginationData;
	export let maxVisiblePages = 5;
	export let showPageSize = true;
	export let pageSizeOptions = [10, 25, 50, 100];

	const dispatch = createEventDispatcher<{
		pageChange: { page: number; limit: number };
		limitChange: { page: number; limit: number };
	}>();

	// Initialize with default values if any pagination properties are undefined
	$: pagination = {
		page: pagination?.page || 1,
		limit: pagination?.limit || pageSizeOptions[0],
		totalCount: pagination?.totalCount || 0,
		totalPages: pagination?.totalPages || 0
	};

	$: totalPages =
		pagination.totalPages || Math.max(1, Math.ceil(pagination.totalCount / pagination.limit) || 0);
	$: currentPage = Math.min(Math.max(1, pagination.page), totalPages);
	$: pageSize = pagination.limit;
	$: startItem = pagination.totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
	$: endItem = Math.min(currentPage * pageSize, pagination.totalCount);

	function getVisiblePages(current: number, total: number, max: number): (number | 'ellipsis')[] {
		if (total <= max) {
			return Array.from({ length: total }, (_, i) => i + 1);
		}

		const pages: (number | 'ellipsis')[] = [];

		// Always show first page
		pages.push(1);

		if (current > 3) {
			pages.push('ellipsis');
		}

		// Show current page and surrounding pages
		for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
			pages.push(i);
		}

		if (current < total - 2) {
			pages.push('ellipsis');
		}

		// Always show last page
		if (total > 1) {
			pages.push(total);
		}

		return pages;
	}

	$: visiblePages = getVisiblePages(currentPage, totalPages, maxVisiblePages);

	function handlePageClick(page: number) {
		if (page !== currentPage && page > 0 && page <= totalPages) {
			dispatch('pageChange', { page, limit: pageSize });
		}
	}

	function handlePageSizeChange(event: Event) {
		const newLimit = parseInt((event.target as HTMLSelectElement).value);
		dispatch('limitChange', { page: 1, limit: newLimit });
	}
</script>

<div class="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
	{#if showPageSize}
		<div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
			<span class="text-sm text-gray-700">
				{#if pagination.totalCount > 0}
					Showing <span class="font-medium">{startItem}</span> to
					<span class="font-medium">{endItem}</span> of
					<span class="font-medium">{pagination.totalCount}</span> results
				{:else}
					No results found
				{/if}
			</span>

			<select
				class="focus:border-primary focus:ring-primary w-full rounded-lg border border-gray-200 px-3
				 py-2 text-sm sm:w-auto"
				value={pageSize}
				on:change={handlePageSizeChange}
			>
				{#each pageSizeOptions as size}
					<option value={size}>{size} per page</option>
				{/each}
			</select>
		</div>
	{/if}

	<nav class="isolate flex -space-x-px rounded-lg shadow-sm" aria-label="Pagination">
		<!-- First Page -->
		<button
			class="relative inline-flex items-center rounded-l-lg border border-gray-300 bg-white px-3 py-2
			   text-sm font-medium text-gray-500 hover:bg-gray-50 focus:z-20
			   disabled:cursor-not-allowed disabled:opacity-50"
			on:click={() => handlePageClick(1)}
			disabled={currentPage === 1}
			aria-label="First page"
		>
			<ChevronsLeft size={20} />
		</button>

		<!-- Previous -->
		<button
			class="relative inline-flex items-center border border-gray-300 bg-white px-3 py-2
			   text-sm font-medium text-gray-500 hover:bg-gray-50 focus:z-20
			   disabled:cursor-not-allowed disabled:opacity-50"
			on:click={() => handlePageClick(currentPage - 1)}
			disabled={currentPage === 1}
			aria-label="Previous page"
		>
			<ChevronLeft size={20} />
		</button>

		<!-- Page Numbers - Hidden on mobile, shown on desktop -->
		<div class="hidden sm:flex">
			{#each visiblePages as page}
				{#if page === 'ellipsis'}
					<span
						class="relative inline-flex items-center border border-gray-300 bg-white px-4 py-2
					 text-sm font-medium text-gray-700"
					>
						...
					</span>
				{:else}
					<button
						class="relative inline-flex items-center border border-gray-300 px-4 py-2 text-sm font-medium
					 {page === currentPage
							? 'z-10 bg-blue-600 text-white focus:z-20'
							: 'bg-white text-gray-500 hover:bg-gray-50 focus:z-20'}"
						on:click={() => handlePageClick(page)}
						aria-current={page === currentPage ? 'page' : undefined}
					>
						{page}
					</button>
				{/if}
			{/each}
		</div>

		<!-- Current Page Indicator - Mobile Only -->
		<span
			class="relative inline-flex items-center border border-gray-300 bg-white px-4 py-2
			   text-sm font-medium text-gray-700 sm:hidden"
		>
			Page {currentPage} of {totalPages}
		</span>

		<!-- Next -->
		<button
			class="relative inline-flex items-center border border-gray-300 bg-white px-3 py-2
			   text-sm font-medium text-gray-500 hover:bg-gray-50 focus:z-20
			   disabled:cursor-not-allowed disabled:opacity-50"
			on:click={() => handlePageClick(currentPage + 1)}
			disabled={currentPage === totalPages || totalPages === 0}
			aria-label="Next page"
		>
			<ChevronRight size={20} />
		</button>

		<!-- Last Page -->
		<button
			class="relative inline-flex items-center rounded-r-lg border border-gray-300 bg-white px-3 py-2
			   text-sm font-medium text-gray-500 hover:bg-gray-50 focus:z-20
			   disabled:cursor-not-allowed disabled:opacity-50"
			on:click={() => handlePageClick(totalPages)}
			disabled={currentPage === totalPages || totalPages === 0}
			aria-label="Last page"
		>
			<ChevronsRight size={20} />
		</button>
	</nav>
</div>

<style>
	/* Optional: Add smooth transitions */
	button {
		transition: all 0.2s ease-in-out;
	}
</style>
