<!-- LeaveRequestItem.svelte -->
<script>
	import createAssetUrl from '$lib/createAssetUrl';
	import { createEventDispatcher } from 'svelte';
	import { writable } from 'svelte/store';
	// Props for the component
	export let leaveRequest;

	const dispatch = createEventDispatcher();

	// State for expanded view
	let expanded = writable(false);

	// Toggle expanded state
	const toggleExpand = () => {
		$expanded = !$expanded;
	};

	// Format date for display
	const formatDate = (dateString) => {
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	};

	// Get status color
	const getStatusColor = (status) => {
		switch (status) {
			case 'APPROVED':
				return 'bg-green-100 text-green-800';
			case 'REJECTED':
				return 'bg-red-100 text-red-800';
			case 'PENDING':
				return 'bg-yellow-100 text-yellow-800';
			default:
				return 'bg-gray-100 text-gray-800';
		}
	};

	// Calculate duration in days
	const calculateDuration = (start, end) => {
		const startDate = new Date(start);
		const endDate = new Date(end);
		const differenceInTime = endDate.getTime() - startDate.getTime();
		const differenceInDays = differenceInTime / (1000 * 3600 * 24);
		return Math.round(differenceInDays) + 1; // Include both start and end day
	};

	// Get formatted duration text
	$: durationDays = calculateDuration(leaveRequest.leaveStartDate, leaveRequest.leaveEndDate);
	$: durationText = durationDays === 1 ? '1 day' : `${durationDays} days`;
</script>

<div
	class="leave-request-card mb-4 overflow-hidden rounded-lg border-l-4 border-blue-500 bg-white shadow-md transition-all duration-300"
>
	<!-- Main card (always visible) -->
	<div class="cursor-pointer p-4 transition-colors hover:bg-blue-50" on:click={toggleExpand}>
		<div class="flex items-center justify-between">
			<div class="flex-1">
				<!-- Primary information -->
				<div class="flex items-center justify-between">
					<h3 class="text-lg font-semibold text-blue-800">{leaveRequest.leaveReason}</h3>
					<span class="rounded-full px-3 py-1 text-sm {getStatusColor(leaveRequest.status)}">
						{leaveRequest.status}
					</span>
				</div>

				<!-- Secondary information -->
				<div class="mt-2 flex items-center gap-4 text-gray-600">
					<div class="flex items-center gap-1">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-4 w-4 text-blue-500"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
							/>
						</svg>
						<span
							>{formatDate(leaveRequest.leaveStartDate)} - {formatDate(
								leaveRequest.leaveEndDate
							)}</span
						>
					</div>
					<div class="flex items-center gap-1">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-4 w-4 text-blue-500"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
						<span>{durationText}</span>
					</div>
				</div>
			</div>

			<!-- Expand/collapse indicator -->
			<div class="ml-4 transition-transform duration-300 {$expanded ? 'rotate-180' : ''}">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-6 w-6 text-blue-500"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M19 9l-7 7-7-7"
					/>
				</svg>
			</div>
		</div>
	</div>

	<!-- Expanded details (visible when expanded) -->
	<div
		class="expanded-content border-t border-blue-100 bg-blue-50 px-4 py-3 transition-all duration-300 {$expanded
			? 'expanded'
			: ''}"
	>
		<!-- User information -->
		<div class="user-info mb-3 flex items-center gap-3">
			{#if leaveRequest.userInfo.profilePicture}
				<div class="h-10 w-10 overflow-hidden rounded-full bg-blue-200">
					<img
						src={createAssetUrl(leaveRequest.userInfo.profilePicture)}
						alt="User"
						class="h-full w-full object-cover"
					/>
				</div>
			{:else}
				<div
					class="flex h-10 w-10 items-center justify-center rounded-full bg-blue-200 font-bold text-blue-600"
				>
					{leaveRequest.userInfo.username.charAt(0).toUpperCase()}
				</div>
			{/if}
			<div>
				<div class="font-medium text-blue-900">{leaveRequest.userInfo.username}</div>
				<div class="text-sm text-blue-700">{leaveRequest.userInfo.role}</div>
			</div>
		</div>

		<!-- Additional details -->
		<div class="grid grid-cols-1 gap-x-6 gap-y-2 text-sm md:grid-cols-2">
			<div class="detail-item">
				<span class="text-gray-500">Email:</span>
				<span class="ml-2 text-blue-800">{leaveRequest.userInfo.email}</span>
			</div>
			<div class="detail-item">
				<span class="text-gray-500">Phone:</span>
				<span class="ml-2 text-blue-800">{leaveRequest.userInfo.phoneNumber}</span>
			</div>
			<div class="detail-item">
				<span class="text-gray-500">Request Date:</span>
				<span class="ml-2 text-blue-800">{formatDate(leaveRequest.requestedDate)}</span>
			</div>
			{#if leaveRequest.userInfo.businessName}
				<div class="detail-item">
					<span class="text-gray-500">Business:</span>
					<span class="ml-2 text-blue-800">{leaveRequest.userInfo.businessName}</span>
				</div>
			{/if}
		</div>

		<!-- Reporting hierarchy -->
		<div class="mt-3 border-t border-blue-100 pt-3">
			<h4 class="mb-2 text-sm font-medium text-blue-800">Reporting Hierarchy</h4>
			<div class="hierarchy-path flex flex-wrap items-center text-xs">
				{#each leaveRequest.userPath as user, index}
					<div class="flex items-center">
						<span class="rounded bg-blue-100 px-2 py-1 text-blue-700"
							>{user.role}: {user.username}</span
						>
						{#if index < leaveRequest.userPath.length - 1}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="mx-1 h-4 w-4 text-gray-400"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M9 5l7 7-7 7"
								/>
							</svg>
						{/if}
					</div>
				{/each}
			</div>
		</div>

		<!-- Action buttons -->
		<div class="mt-4 flex justify-end gap-2">
			{#if leaveRequest.status === 'PENDING'}
				<button
					on:click={() => {
						
						dispatch('approve', leaveRequest);
					}}
					class="rounded border border-green-300 bg-green-100 px-3 py-1 text-sm text-green-700 transition-colors hover:bg-green-200"
				>
					Approve
				</button>
				<button
					on:click={() => {
						dispatch('reject', leaveRequest);
					}}
					class="rounded border border-red-300 bg-red-100 px-3 py-1 text-sm text-red-700 transition-colors hover:bg-red-200"
				>
					Reject
				</button>
			{/if}
		</div>
	</div>
</div>

<style>
	.leave-request-card {
		max-width: 100%;
		transition: all 0.3s ease;
	}

	.leave-request-card:hover {
		box-shadow:
			0 10px 15px -3px rgba(0, 0, 0, 0.1),
			0 4px 6px -2px rgba(0, 0, 0, 0.05);
	}

	.expanded-content {
		max-height: 0;
		opacity: 0;
		overflow: hidden;
		transition:
			max-height 0.5s ease,
			opacity 0.3s ease,
			padding 0.3s ease;
	}

	.expanded-content.expanded {
		max-height: 800px;
		opacity: 1;
	}

	.hierarchy-path {
		gap: 0.5rem;
		flex-wrap: wrap;
	}
</style>
