<script>
	import Modal from '$lib/components/Modal.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { slide, fade } from 'svelte/transition';
	import { onMount } from 'svelte';
	import { writable, get } from 'svelte/store';
	import {
		modalStatus,
		leaveRequestList,
		isLeaveRequestLoading,
		paginationData,
		selectedLeaveRequest
	} from '../viewmodels/LeaveManagerViewModel';

	import {
		handleFetchLeaveRequests,
		handleApproveLeaveRequest,
		handleRejectLeaveRequest,
		handleDeleteLeaveRequest
	} from '../viewmodels/LeaveManagerViewModel';

	import LeaveFilter from './LeaveFilter.svelte';
	import LeaveRequestItem from './LeaveRequestItem.svelte';
	import ExcelLeaveRequestExport from './ExcelLeaveRequestExport.svelte';

	const selectedLeaveRequestIds = writable([]);
	const filters = writable({});

	function toggleSelectAll() {
		// If all items are already selected, deselect all
		if (
			$selectedLeaveRequestIds.length === $leaveRequestList.length &&
			$leaveRequestList.length > 0
		) {
			selectedLeaveRequestIds.set([]);
		} else {
			// Otherwise, select all items
			const allIds = $leaveRequestList.map((LeaveRequest) => LeaveRequest._id);
			selectedLeaveRequestIds.set(allIds);
		}
	}

	function toggleLeaveRequestSelection(id) {
		// Check if the ID is already in the selected list
		if ($selectedLeaveRequestIds.includes(id)) {
			// If yes, remove it (deselect)
			selectedLeaveRequestIds.update((ids) => ids.filter((existingId) => existingId !== id));
		} else {
			// If not, add it (select)
			selectedLeaveRequestIds.update((ids) => [...ids, id]);
		}
	}

	// Function to check if all LeaveRequests are selected
	$: isAllSelected =
		$leaveRequestList.length > 0 && $selectedLeaveRequestIds.length === $leaveRequestList.length;

	// Function to check if some LeaveRequests are selected but not all
	$: isPartiallySelected =
		$selectedLeaveRequestIds.length > 0 &&
		$selectedLeaveRequestIds.length < $leaveRequestList.length;

	function handleFilterChange(event) {
		const newFilters = { ...get(filters), ...event.detail };
		filters.set(newFilters);

		// Reset pagination when filters change
		if (JSON.stringify(event.detail) !== '{}') {
			paginationData.update((data) => ({
				...data,
				currentPage: 1
			}));
		}

		handleFetchLeaveRequests(newFilters);
		selectedLeaveRequestIds.set([]);
	}
</script>

{#if !$modalStatus.delete}
	<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
		<!-- Attractive Header -->
		<div class="mb-8 text-center">
			<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
				Leave Requests Manager
			</h1>
			<p class="mx-auto max-w-3xl text-xl text-gray-600">
				Approve or Reject Personnel Leave Requests
			</p>
		</div>

		<!-- Filter Section with Modern Design -->
		<div class="mb-6" transition:slide>
			<LeaveFilter
				on:reset={() => {
					filters.set({});
					paginationData.update((data) => ({
						...data,
						currentPage: 1
					}));
					handleFetchLeaveRequests({});
				}}
				on:filterChange={handleFilterChange}
			/>
		</div>
		<!-- Loading Indicator -->
		{#if $isLeaveRequestLoading}
			<div
				class="flex flex-col items-center justify-center py-12"
				transition:fade={{ duration: 200 }}
			>
				<div class="mb-4 h-12 w-12 animate-spin rounded-full border-t-4 border-blue-500"></div>
				<p class="text-lg text-gray-600">Loading Leave Requests Data...</p>
			</div>
		{:else}
			<!-- Export Actions Row - Improved Layout -->
			<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
				<!-- Selection Counter and Select All -->
				<div class="flex items-center space-x-3">
					{#if $leaveRequestList.length > 0}
						<label class="flex items-center">
							<input
								type="checkbox"
								checked={isAllSelected}
								indeterminate={isPartiallySelected}
								on:change={toggleSelectAll}
								class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
							/>
							<span class="ml-2 font-medium text-gray-700">Select All</span>
						</label>

						{#if $selectedLeaveRequestIds.length > 0}
							<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
								{$selectedLeaveRequestIds.length} Leave Requests {$selectedLeaveRequestIds.length ===
								1
									? ''
									: 's'} selected
							</span>
						{/if}
					{/if}
				</div>

				<ExcelLeaveRequestExport
					leaveRequestList={$leaveRequestList}
					isLeaveRequestLoading={$isLeaveRequestLoading}
					selectedLeaveRequestIds={$selectedLeaveRequestIds}
					disabled={$isLeaveRequestLoading || $selectedLeaveRequestIds.length === 0}
				/>
			</div>
			<!-- leaveRequest List Section - Improved Layout -->
			<div class="space-y-4">
				{#if $leaveRequestList.length === 0}
					<!-- Empty state -->
					<div
						class="flex flex-col items-center justify-center rounded-lg bg-white p-12 text-center shadow-sm"
					>
						<svg
							class="mb-4 h-16 w-16 text-gray-400"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							></path>
						</svg>
						<h3 class="mb-2 text-xl font-medium text-gray-900">No Leave Request records found</h3>
						<p class="mb-6 text-base text-gray-600">
							Try adjusting your filters or selecting a different date range.
						</p>
					</div>
				{:else}
					<div class="space-y-4">
						{#each $leaveRequestList as leaveRequest, index (leaveRequest._id)}
							<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
								<!-- Checkbox for leaveRequest selection - Better aligned -->
								<div class="self-start py-5 pr-2 pl-4">
									<input
										type="checkbox"
										checked={$selectedLeaveRequestIds.includes(leaveRequest._id)}
										on:change={() => toggleLeaveRequestSelection(leaveRequest._id)}
										class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
									/>
								</div>

								<!-- leaveRequest Item Component - Now takes full remaining width -->
								<div class="flex-grow py-1">
									<LeaveRequestItem
										on:approve={async (e) => {
											await handleApproveLeaveRequest(e.detail._id);
                                            handleFetchLeaveRequests($filters);
										}}
										on:reject={async (e) => {
											await handleRejectLeaveRequest(e.detail._id);
                                            handleFetchLeaveRequests($filters);
										}}
										{leaveRequest}
									/>
								</div>
							</div>
						{/each}
					</div>

					<div class="mt-6">
						<Pagination
							pagination={{
								page: $paginationData.currentPage,
								totalCount: $paginationData.totalCount,
								totalPages: $paginationData.totalPages
							}}
							on:limitChange={(event) => {
								// Create a new filters object with pagination details
								const newFilters = {
									...get(filters),
									page: event.detail.page,
									limit: event.detail.limit
								};

								// Update stores in one go to avoid redundant API calls
								filters.set(newFilters);

								// Fetch leaveRequests with updated filters
								handleFetchLeaveRequests(newFilters);

								// Clear selections when changing pages
								selectedLeaveRequestIds.set([]);
							}}
							on:pageChange={(event) => {
								// Create a new filters object with pagination details
								console.log(event.detail);
								const newFilters = {
									...get(filters),
									page: event.detail.page,
									limit: event.detail.limit
								};

								// Update stores in one go to avoid redundant API calls
								filters.set(newFilters);

								// Fetch leaveRequests with updated filters
								handleFetchLeaveRequests(newFilters);

								// Clear selections when changing pages
								selectedLeaveRequestIds.set([]);
							}}
						/>
					</div>
				{/if}
			</div>
		{/if}
	</div>
{/if}
