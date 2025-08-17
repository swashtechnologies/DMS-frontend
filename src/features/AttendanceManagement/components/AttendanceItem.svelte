<script>
	import { format } from 'date-fns';

	// Props for the component
	export let attendanceData = {};

	// State for toggling detail view
	let showDetails = false;

	// Format date helper function
	const formatDate = (dateString) => {
		if (!dateString) return 'N/A';
		try {
			const options = {
				year: 'numeric',
				month: 'short',
				day: 'numeric',
				hour: '2-digit',
				minute: '2-digit'
			};
			return new Date(dateString).toLocaleDateString('en-US', options);
		} catch (error) {
			return 'Invalid Date';
		}
	};

	// Toggles detail view
	const toggleDetails = () => {
		showDetails = !showDetails;
	};

	// Calculated properties
	$: day = attendanceData.checkinTime ? new Date(attendanceData.checkinTime) : new Date();
	$: formattedDate = formatDate(attendanceData.checkinTime);
	$: isActive = attendanceData.status === 'ACTIVE';
	$: isOnLeave = attendanceData.status === 'ON_LEAVE'; // Assuming there's an ON_LEAVE status
	$: reportingManager = attendanceData.userHierarchy?.find(
		(user) => user._id === attendanceData.reportsTo
	);
	$: territories = attendanceData.territories || [];
	$: territoryHierarchies = attendanceData.territoryHierarchies || [];
	$: statusClass = isActive
		? 'bg-blue-100 text-blue-800'
		: isOnLeave
			? 'bg-amber-100 text-amber-800'
			: 'bg-gray-100 text-red-800';
	$: statusText = isActive ? 'Active' : isOnLeave ? 'On Leave' : 'Inactive';
</script>

<div
	class="mb-4 overflow-hidden rounded-lg border border-blue-100 bg-white shadow-md transition-all duration-300 hover:shadow-lg"
>
	<!-- Main card that's always visible -->
	<div on:click={toggleDetails} class="flex cursor-pointer items-center justify-between p-4">
		<!-- User info -->
		<div class="flex items-center space-x-3">
			<div class="flex-shrink-0">
				<div
					class="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-lg font-semibold text-white shadow-sm"
				>
					{attendanceData.username ? attendanceData.username.substring(0, 2).toUpperCase() : 'NA'}
				</div>
			</div>
			<div>
				<h3 class="font-bold text-blue-900">{attendanceData.username}</h3>
				<h2 class="font-medium text-blue-800">{day.toDateString()}</h2>
				<p class="text-sm text-blue-600">{attendanceData.role}</p>
			</div>
		</div>

		<!-- Status information -->
		<div class="flex items-center space-x-4">
			<span class={`rounded-full px-2 py-1 text-xs font-medium ${statusClass}`}>
				{statusText}
			</span>
			<span class="text-blue-400">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class={`h-5 w-5 transform transition-transform ${showDetails ? 'rotate-180' : ''}`}
					viewBox="0 0 20 20"
					fill="currentColor"
				>
					<path
						fill-rule="evenodd"
						d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
						clip-rule="evenodd"
					/>
				</svg>
			</span>
		</div>
	</div>

	<!-- Details section (expanded when clicked) -->
	{#if showDetails}
		<div class="border-t border-blue-100 bg-blue-50 px-4 pt-2 pb-4">
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<!-- Contact information -->
				<div>
					<h4 class="mb-2 text-sm font-medium text-blue-700">Contact Information</h4>
					<div class="space-y-2 rounded-lg bg-white p-3 shadow-sm">
						<p class="flex items-center text-sm text-blue-600">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="mr-2 h-4 w-4 text-blue-400"
								viewBox="0 0 20 20"
								fill="currentColor"
							>
								<path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
								<path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
							</svg>
							{attendanceData.email}
						</p>
						<p class="flex items-center text-sm text-blue-600">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="mr-2 h-4 w-4 text-blue-400"
								viewBox="0 0 20 20"
								fill="currentColor"
							>
								<path
									d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"
								/>
							</svg>
							{attendanceData.phoneNumber}
						</p>
					</div>
				</div>

				<!-- Reporting structure -->
				<div>
					<h4 class="mb-2 text-sm font-medium text-blue-700">Reporting To</h4>
					{#if reportingManager}
						<div class="flex items-center rounded-lg border border-blue-200 bg-white p-3 shadow-sm">
							<div class="mr-3 flex-shrink-0">
								<div
									class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white"
								>
									{reportingManager.username
										? reportingManager.username.substring(0, 2).toUpperCase()
										: 'NA'}
								</div>
							</div>
							<div>
								<p class="text-sm font-medium text-blue-800">{reportingManager.username}</p>
								<p class="text-xs text-blue-600">{reportingManager.role}</p>
							</div>
						</div>
					{:else}
						<p class="rounded-lg bg-white p-3 text-sm text-blue-500 shadow-sm">
							No reporting manager found
						</p>
					{/if}
				</div>

				<!-- Territories -->
				<div class="md:col-span-2">
					<h4 class="mb-2 text-sm font-medium text-blue-700">Assigned Territories</h4>
					<div class="rounded-lg bg-white p-3 shadow-sm">
						{#if territories.length > 0}
							<div class="flex flex-wrap gap-2">
								{#each territories as territory}
									<span
										class="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 shadow-sm"
									>
										{territory.name}
									</span>
								{/each}
							</div>
						{:else}
							<p class="text-sm text-blue-500">No territories assigned</p>
						{/if}
					</div>
				</div>

				<!-- Territory Hierarchies -->
				{#if territoryHierarchies.length > 0}
					<div class="md:col-span-2">
						<h4 class="mb-2 text-sm font-medium text-blue-700">Territory Hierarchies</h4>
						<div class="rounded-lg bg-white p-3 shadow-sm">
							<div class="flex flex-wrap gap-2">
								{#each territoryHierarchies as hierarchy}
									<div class="flex items-center">
										{#if hierarchy.level !== 'COUNTRY'}
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="mx-1 h-3 w-3 text-blue-300"
												viewBox="0 0 20 20"
												fill="currentColor"
											>
												<path
													fill-rule="evenodd"
													d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
													clip-rule="evenodd"
												/>
											</svg>
										{/if}
										<span
											class="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 shadow-sm"
										>
											{hierarchy.name} ({hierarchy.level})
										</span>
									</div>
								{/each}
							</div>
						</div>
					</div>
				{/if}

				<!-- Attendance Details -->
				<div class="md:col-span-2">
					<h4 class="mb-2 text-sm font-medium text-blue-700">Attendance Details</h4>
					<div
						class="grid grid-cols-2 gap-3 rounded-lg border border-blue-200 bg-white p-3 text-sm shadow-sm"
					>
						<div>
							<span class="text-blue-500">Check-in Time:</span>
							<p class="font-medium text-blue-700">{formatDate(attendanceData.checkinTime)}</p>
						</div>
						<div>
							<span class="text-blue-500">Check-out Time:</span>
							<p class="font-medium text-blue-700">
								{attendanceData.checkoutTime
									? formatDate(attendanceData.checkoutTime)
									: 'Not checked out'}
							</p>
						</div>
						<div>
							<span class="text-blue-500">Created On:</span>
							<p class="font-medium text-blue-700">{formatDate(attendanceData.createdAt)}</p>
						</div>
						<div>
							<span class="text-blue-500">Last Updated:</span>
							<p class="font-medium text-blue-700">{formatDate(attendanceData.updatedAt)}</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	{/if}
</div>
