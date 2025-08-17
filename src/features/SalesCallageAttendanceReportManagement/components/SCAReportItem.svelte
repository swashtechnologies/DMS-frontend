<script>
	import {
		ChevronDown,
		ChevronRight,
		User,
		Phone,
		Mail,
		Map,
		Briefcase,
		Target,
		Calendar,
		Users,
		Activity
	} from 'lucide-svelte';
	import Avatar from '$lib/components/Avatar.svelte';
	import createAssetUrl from '$lib/createAssetUrl';

	export let reportItem;

	let isExpanded = false;
	let showTerritoryDetails = false;
	let showSuperiorDetails = false;

	const toggleExpand = () => {
		isExpanded = !isExpanded;
	};

	const toggleTerritory = () => {
		showTerritoryDetails = !showTerritoryDetails;
	};

	const toggleSuperior = () => {
		showSuperiorDetails = !showSuperiorDetails;
	};

	// Helper function to format percentages
	const formatPercentage = (value) => {
		return `${value}%`;
	};

	// Helper function to calculate target achievement
	const calculateAchievement = () => {
		if (!reportItem.salesTargets.totalTarget) return 0;
		return ((reportItem.sales.totalSales / reportItem.salesTargets.totalTarget) * 100).toFixed(1);
	};
</script>

<div class="w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
	<!-- Basic info header - Always visible -->
	<div class="flex items-center justify-between border-b border-gray-200 bg-gray-50 p-4">
		<div class="flex items-center space-x-3">
			{#if reportItem.profilePicture}
				<Avatar
					src={createAssetUrl(reportItem.profilePicture)}
					name={reportItem.username}
					size="md"
				/>
			{:else}
				<div class="rounded-full bg-blue-100 p-2">
					<User size={20} class="text-blue-600" />
				</div>
			{/if}
			<div>
				<h3 class="text-lg font-semibold text-gray-800">{reportItem.username}</h3>
				<div class="mt-1 flex items-center text-sm text-gray-500">
					<Map size={14} class="mr-1" />
					<span
						>{reportItem.territoryHierarchy[2]?.name || 'N/A'}, {reportItem.territoryHierarchy[1]
							?.name || 'N/A'}</span
					>
				</div>
			</div>
		</div>

		<div class="flex items-center space-x-2">
			<button
				class="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
				on:click={toggleExpand}
			>
				{#if isExpanded}
					<span class="mr-1">Collapse</span>
					<ChevronDown size={16} />
				{:else}
					<span class="mr-1">Expand</span>
					<ChevronRight size={16} />
				{/if}
			</button>
		</div>
	</div>

	<!-- Key metrics - Always visible -->
	<div class="grid grid-cols-2 gap-4 bg-white p-4 md:grid-cols-4">
		<div class="flex flex-col border-r border-gray-100 pr-2">
			<span class="flex items-center text-xs text-gray-500">
				<Target size={12} class="mr-1" />
				Sales Achievement
			</span>
			<span class="text-lg font-semibold text-blue-600">{calculateAchievement()}%</span>
		</div>

		<div class="flex flex-col border-r border-gray-100 pr-2">
			<span class="flex items-center text-xs text-gray-500">
				<Calendar size={12} class="mr-1" />
				Attendance
			</span>
			<span class="text-lg font-semibold text-green-600"
				>{formatPercentage(reportItem.attendance.attendancePercentage)}</span
			>
		</div>

		<div class="flex flex-col border-r border-gray-100 pr-2">
			<span class="flex items-center text-xs text-gray-500">
				<Users size={12} class="mr-1" />
				Outlet ECO
			</span>
			<span class="text-lg font-semibold text-purple-600">{reportItem.eco.outletEco}%</span>
		</div>

		<div class="flex flex-col">
			<span class="flex items-center text-xs text-gray-500">
				<Activity size={12} class="mr-1" />
				Productive Visits
			</span>
			<span class="text-lg font-semibold text-amber-600">{reportItem.callage.productiveVisits}</span
			>
		</div>
	</div>

	<!-- Expandable section -->
	{#if isExpanded}
		<div class="border-t border-gray-200 bg-gray-50 p-4">
			<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
				<!-- Contact Info -->
				<div class="rounded-md bg-white p-4 shadow-sm">
					<h4 class="mb-3 font-medium text-gray-700">Contact Information</h4>
					<div class="space-y-2">
						<div class="flex items-center text-sm">
							<Mail size={16} class="mr-2 text-gray-500" />
							<span>{reportItem.email}</span>
						</div>
						<div class="flex items-center text-sm">
							<Phone size={16} class="mr-2 text-gray-500" />
							<span>{reportItem.phoneNumber}</span>
						</div>
					</div>
				</div>

				<!-- Sales & Calls Stats -->
				<div class="rounded-md bg-white p-4 shadow-sm">
					<h4 class="mb-3 font-medium text-gray-700">Sales & Call Statistics</h4>
					<div class="grid grid-cols-2 gap-4">
						<div>
							<p class="text-xs text-gray-500">Total Sales</p>
							<p class="text-sm font-semibold">{reportItem.sales.totalSales}</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">Target</p>
							<p class="text-sm font-semibold">{reportItem.salesTargets.totalTarget}</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">Total Visits</p>
							<p class="text-sm font-semibold">{reportItem.callage.totalVisits}</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">Sales Calls</p>
							<p class="text-sm font-semibold">{reportItem.callage.salesCalls}</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">Follow Ups</p>
							<p class="text-sm font-semibold">{reportItem.callage.followUps}</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">Lines Per Call</p>
							<p class="text-sm font-semibold">{reportItem.callage.avgLinesPerCall}</p>
						</div>
					</div>
				</div>

				<!-- Outlet Coverage -->
				<div class="rounded-md bg-white p-4 shadow-sm">
					<h4 class="mb-3 font-medium text-gray-700">Outlet Coverage</h4>
					<div class="grid grid-cols-2 gap-4">
						<div>
							<p class="text-xs text-gray-500">Total Outlets</p>
							<p class="text-sm font-semibold">{reportItem.eco.totalOutlets}</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">Active Outlets</p>
							<p class="text-sm font-semibold">{reportItem.eco.activeOutlets}</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">ECO</p>
							<p class="text-sm font-semibold">{reportItem.eco.outletEco}%</p>
						</div>
					</div>
				</div>

				<!-- Territory & Hierarchy -->
				<div class="rounded-md bg-white p-4 shadow-sm">
					<div class="mb-3 flex items-center justify-between">
						<h4 class="font-medium text-gray-700">Territory Hierarchy</h4>
						<button class="flex items-center text-xs text-blue-600" on:click={toggleTerritory}>
							{showTerritoryDetails ? 'Hide' : 'Show'}
							{#if showTerritoryDetails}
								<ChevronDown size={14} />
							{:else}
								<ChevronRight size={14} />
							{/if}
						</button>
					</div>

					{#if showTerritoryDetails}
						<div class="space-y-2">
							{#each reportItem.territoryHierarchy as territory}
								<div class="flex items-center justify-between text-sm">
									<span class="text-gray-500">{territory.level}</span>
									<span class="font-medium">{territory.name}</span>
								</div>
							{/each}
						</div>
					{:else}
						<div class="text-sm text-gray-500">Click "Show" to view territory details</div>
					{/if}

					<div class="mt-3 border-t border-gray-100 pt-3">
						<div class="mb-3 flex items-center justify-between">
							<h4 class="font-medium text-gray-700">Superior Hierarchy</h4>
							<button class="flex items-center text-xs text-blue-600" on:click={toggleSuperior}>
								{showSuperiorDetails ? 'Hide' : 'Show'}
								{#if showSuperiorDetails}
									<ChevronDown size={14} />
								{:else}
									<ChevronRight size={14} />
								{/if}
							</button>
						</div>

						{#if showSuperiorDetails}
							<div class="space-y-2">
								{#each reportItem.superiorHierarchy as superior}
									<div class="flex items-center justify-between text-sm">
										<span class="text-gray-500">{superior.role}</span>
										<span class="font-medium">{superior.name}</span>
									</div>
								{/each}
							</div>
						{:else}
							<div class="text-sm text-gray-500">Click "Show" to view superior details</div>
						{/if}
					</div>
				</div>
			</div>
		</div>
	{/if}
</div>
