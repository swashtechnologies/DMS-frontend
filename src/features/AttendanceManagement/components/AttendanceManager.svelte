<script>
	import AttendanceFilter from './AttendanceFilter.svelte';
	import { slide, fade } from 'svelte/transition';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import { onMount } from 'svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { writable } from 'svelte/store';
	import fetchAttendance from '../services/fetchAttendance';
	import { on } from 'svelte/events';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import ExcelAttendanceExport from './ExcelAttendanceExport.svelte';
	import AttendanceItem from './AttendanceItem.svelte';
	const attendanceList = writable([]);
	const selectedAttendanceIds = writable([]);
	const isAttendanceLoading = writable(false);
	const filters = writable({
		search: '',
		role: 'DSE',
		startDate: new Date(),
		endDate: new Date()
	});
	const paginationData = writable({
		currentPage: 1,
		totalCount: 0,
		totalPages: 0
	});

	async function handleFetchAttendance(filters = {}) {
		try {
			const {
				search,
				tenantId,
				nsmId,
				rsmId,
				asmId,
				stlId,
				distId,
				dseId,
				startDate,
				endDate,
				includeHierarchy
			} = filters;
			const priorityKeys = ['dseId', 'distId', 'stlId', 'asmId', 'rsmId', 'nsmId'];
			const selectedKey = priorityKeys.find((key) => filters[key]);

			const requestParams = {
				search,
				tenantId,
				startDate,
				endDate,
				includeHierarchy
			};

			if (selectedKey) {
				requestParams.userIdOfInterest = filters[selectedKey];
			}

			// Remove keys with null, undefined, or empty string values
			Object.keys(requestParams).forEach((key) => {
				const value = requestParams[key];
				if (value === null || value === undefined || value === '') {
					delete requestParams[key];
				}
			});

			const result = await fetchAttendance(requestParams);
			if (result.success) {
				console.log(result.data);
				attendanceList.set(result.data);
				paginationData.set({
					currentPage: result.currentPage,
					totalCount: result.totalCount,
					totalPages: result.totalPages
				});
			} else {
				throw new Error(result.message);
			}
		} catch (error) {
			console.log(error);
			addToast({
				message: error.message,
				type: 'error'
			});
		}
	}

	function handleExportComplete() {
		addToast({
			message: 'Excel file exported successfully',
			type: 'success'
		});
	}

	async function handleFilterChange(event) {
		filters.set(event.detail);
	}

	$: handleFetchAttendance($filters);

	function toggleSelectAll() {
		// If all items are already selected, deselect all
		if ($selectedAttendanceIds.length === $attendanceList.length && $attendanceList.length > 0) {
			selectedAttendanceIds.set([]);
		} else {
			// Otherwise, select all items
			const allIds = $attendanceList.map((attendance) => attendance._id);
			selectedAttendanceIds.set(allIds);
		}
	}

	function toggleattendanceSelection(id) {
		// Check if the ID is already in the selected list
		if ($selectedAttendanceIds.includes(id)) {
			// If yes, remove it (deselect)
			selectedAttendanceIds.update((ids) => ids.filter((existingId) => existingId !== id));
		} else {
			// If not, add it (select)
			selectedAttendanceIds.update((ids) => [...ids, id]);
		}
	}
</script>

<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
	<!-- Attractive Header -->
	<div class="mb-8 text-center">
		<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
			Attendance Tracker
		</h1>
		<p class="mx-auto max-w-3xl text-xl text-gray-600">View Activity Status of your personnel</p>
	</div>

	<!-- Filter Section with Modern Design -->
	<div class="mb-6" transition:slide>
		<AttendanceFilter
			on:filterChange={handleFilterChange}
			user={$userStore}
		/>
	</div>

	<!-- Loading Indicator -->
	{#if $isAttendanceLoading}
		<div class="flex flex-col items-center justify-center py-12" transition:fade>
			<div
				class="battendance-t-4 battendance-blue-500 mb-4 h-12 w-12 animate-spin rounded-full"
			></div>
			<p class="text-lg text-gray-600">Loading Attendance Data...</p>
		</div>
	{:else}
		<!-- Export Actions Row - Improved Layout -->
		<div class="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
			<!-- Selection Counter and Select All -->
			<div class="flex items-center space-x-3">
				{#if $attendanceList.length > 0}
					<label class="flex items-center">
						<input
							type="checkbox"
							checked={$selectedAttendanceIds.length === $attendanceList.length &&
								$attendanceList.length > 0}
							on:change={toggleSelectAll}
							class="battendance-gray-300 h-5 w-5 rounded text-blue-600 focus:ring-blue-500"
						/>
						<span class="ml-2 font-medium text-gray-700">Select All</span>
					</label>

					{#if $selectedAttendanceIds.length > 0}
						<span class="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-800">
							{$selectedAttendanceIds.length} attendance{$selectedAttendanceIds.length === 1
								? ''
								: 's'} selected
						</span>
					{/if}
				{/if}
			</div>

			<!-- Excel Export Component - More Prominent -->
			<ExcelAttendanceExport
				attendanceList={$attendanceList}
				selectedAttendanceIds={$selectedAttendanceIds}
				disabled={$isAttendanceLoading || $attendanceList.length === 0}
				on:exported={handleExportComplete}
			/>
		</div>
		<!-- Attendance List Section - Improved Layout -->
		<div class="space-y-4">
			{#if $attendanceList.length === 0}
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
					<h3 class="mb-2 text-xl font-medium text-gray-900">No attendance records found</h3>
					<p class="mb-6 text-base text-gray-600">
						Try adjusting your filters or selecting a different date range.
					</p>
				</div>
			{:else}
				<div class="space-y-4" transition:fade>
					{#each $attendanceList as attendance, index}
						<div class="flex items-start overflow-hidden rounded-lg bg-white shadow-sm">
							<!-- Checkbox for attendance selection - Better aligned -->
							<div class="self-start py-5 pr-2 pl-4">
								<input
									type="checkbox"
									checked={$selectedAttendanceIds.includes(attendance._id)}
									on:change={() => toggleattendanceSelection(attendance._id)}
									class="battendance-gray-300 h-5 w-5 rounded text-blue-600 focus:ring-blue-500"
								/>
							</div>

							<!-- attendance Item Component - Now takes full remaining width -->
							<div class="flex-grow py-1">
								<AttendanceItem attendanceData={attendance} />
							</div>
						</div>
					{/each}
				</div>

				<!-- Pagination Component - Add if needed -->
				{#if $paginationData.totalPages > 1}
					<div class="mt-6">
						<Pagination
							currentPage={$paginationData.currentPage}
							totalPages={$paginationData.totalPages}
							onPageChange={(page) => {
								paginationData.update((data) => ({ ...data, currentPage: page }));
								// Refresh attendance data for the new page
							}}
						/>
					</div>
				{/if}
			{/if}
		</div>
	{/if}
</div>
