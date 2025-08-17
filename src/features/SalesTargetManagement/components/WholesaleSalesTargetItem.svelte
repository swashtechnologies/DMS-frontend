<script>
	import {
		Edit,
		Trash2,
		Calendar,
		Target,
		TrendingUp,
		Clock,
		User,
		Map,
		Briefcase,
		CreditCard,
		FileText,
		ChevronDown,
		ChevronUp,
		Check,
		X
	} from 'lucide-svelte';
	import updateWholesaleSalesTarget from '../services/updateWholesaleSalesTarget';

	// Props for the component
	export let salesTarget = {};

	// Create event dispatcher
	import { createEventDispatcher } from 'svelte';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	const dispatch = createEventDispatcher();

	// State variables
	let showDetails = false;
	let showStlInfo = false;
	let showAdditionalInfo = false;
	let showPerformanceMetrics = false;
	let isEditingTarget = false;
	let newTargetValue = salesTarget.salesTargetValue;

	// Format date function
	const formatDate = (dateString) => {
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	};

	// Format datetime function
	const formatDateTime = (dateString) => {
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	};

	// Calculate remaining days
	const calculateRemainingDays = (endDate) => {
		const end = new Date(endDate);
		const today = new Date();
		const diffTime = end - today;
		const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
		return diffDays > 0 ? diffDays : 0;
	};

	// Calculate progress percentage
	const calculateProgress = (achievement, target) => {
		if (!target) return 0;
		const percentage = (achievement / target) * 100;
		return Math.min(percentage, 100).toFixed(1);
	};

	const handleSalesTargetUpdate = async (data) => {
		try {
			console.log(data);
			await updateWholesaleSalesTarget(data);
			salesTarget.salesTargetValue = data.salesTargetValue;
			isEditingTarget = false;
			addToast({ type: 'success', message: 'Sales target updated successfully!' });
		} catch (error) {
			addToast({
				type: 'error',
				message: error.message || 'Failed to update sales target. Please try again.'
			});
		}
	};

	// Event handlers
	const handleEdit = () => {
		dispatch('edit', salesTarget);
	};

	const handleDelete = () => {
		dispatch('delete', salesTarget);
	};

	// Target editing handlers
	const startEditing = () => {
		newTargetValue = salesTarget.salesTargetValue;
		isEditingTarget = true;
	};

	const cancelEditing = () => {
		isEditingTarget = false;
	};

	const saveNewTarget = () => {
		if (newTargetValue > 0) {
			handleSalesTargetUpdate({
				_id: salesTarget._id,
				salesTargetValue: newTargetValue
			});
		}
	};

	// Calculate values
	$: progressPercentage = calculateProgress(salesTarget.achievement, salesTarget.salesTargetValue);
	$: remainingDays = calculateRemainingDays(salesTarget.endDate);
	$: startDateFormatted = formatDate(salesTarget.startDate);
	$: endDateFormatted = formatDate(salesTarget.endDate);
	$: createdAtFormatted = formatDateTime(salesTarget.createdAt);
	$: updatedAtFormatted = formatDateTime(salesTarget.updatedAt);
	$: daysTotal =
		calculateRemainingDays(salesTarget.endDate) +
		Math.ceil((new Date() - new Date(salesTarget.startDate)) / (1000 * 60 * 60 * 24));
	$: daysPassed = daysTotal - remainingDays;
	$: timeProgress = Math.min((daysPassed / daysTotal) * 100, 100).toFixed(1);
</script>

<div
	class="transform overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg transition-all duration-300 hover:shadow-xl"
>
	<!-- Card Header with gradient -->
	<div class="bg-gradient-to-r from-blue-500 to-indigo-600 p-4 text-white">
		<div class="flex items-center justify-between">
			<div class="flex items-center space-x-3">
				{#if salesTarget.tenantId && salesTarget.tenant.name}
					<div
						class="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-lg font-bold text-white"
					>
						{salesTarget.tenant.name.charAt(0)}
					</div>
					<div>
						<h3 class="text-lg font-semibold">{salesTarget.tenant.name}</h3>
						<p class="text-xs text-white/80">Code: {salesTarget.tenant.code}</p>
					</div>
				{:else}
					<div
						class="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-lg font-bold text-white"
					>
						?
					</div>
					<h3 class="text-lg font-semibold">Unknown Tenant</h3>
				{/if}
			</div>
			<div class="flex space-x-2">
				<button
					class="rounded-full bg-white/10 p-1.5 transition-colors hover:bg-red-400"
					on:click={handleDelete}
					aria-label="Delete target"
				>
					<Trash2 size={16} />
				</button>
			</div>
		</div>
	</div>

	<!-- Card Body - Essential Information -->
	<div class="p-5">
		<!-- Target and Achievement -->
		<div class="mb-5 grid grid-cols-2 gap-4">
			<div class="relative rounded-lg bg-blue-50 p-3">
				<div class="mb-1 flex items-center justify-between">
					<div class="flex items-center text-blue-600">
						<Target size={16} class="mr-1" />
						<span class="text-xs font-medium">Target Amount</span>
					</div>
					{#if !isEditingTarget}
						<button
							class="text-blue-600 hover:text-blue-800"
							on:click={startEditing}
							aria-label="Edit target value"
						>
							<Edit size={14} />
						</button>
					{/if}
				</div>

				{#if isEditingTarget}
					<div class="mt-1 flex items-center">
						<div class="flex-grow">
							<input
								type="number"
								bind:value={newTargetValue}
								class="w-full rounded border border-blue-300 p-1 text-lg font-bold text-gray-800"
								step="1000"
							/>
						</div>
						<div class="ml-2 flex">
							<button
								class="mr-1 rounded bg-green-500 p-1 text-white"
								on:click={saveNewTarget}
								aria-label="Save new target"
							>
								<Check size={14} />
							</button>
							<button
								class="rounded bg-red-500 p-1 text-white"
								on:click={cancelEditing}
								aria-label="Cancel editing"
							>
								<X size={14} />
							</button>
						</div>
					</div>
				{:else}
					<p class="text-lg font-bold text-gray-800">
						Rs {salesTarget.salesTargetValue.toLocaleString()}
					</p>
				{/if}
			</div>

			<div class="rounded-lg bg-indigo-50 p-3">
				<div class="mb-1 flex items-center text-indigo-600">
					<TrendingUp size={16} class="mr-1" />
					<span class="text-xs font-medium">Achievement</span>
				</div>
				<p class="text-lg font-bold text-gray-800">
					Rs {salesTarget.achievement ? salesTarget.achievement.toLocaleString() : '0'}
				</p>
			</div>
		</div>

		<!-- Progress Bar -->
		<div class="mb-5">
			<div class="mb-1 flex items-center justify-between">
				<span class="text-xs font-medium text-gray-500">Goal Progress</span>
				<span class="text-xs font-semibold text-blue-600">{progressPercentage}%</span>
			</div>
			<div class="h-2 overflow-hidden rounded-full bg-gray-200">
				<div
					class="h-2 rounded-full bg-gradient-to-r from-blue-400 to-indigo-500"
					style="width: {progressPercentage}%"
				></div>
			</div>
		</div>

		<!-- Time Progress Bar -->
		<div class="mb-5">
			<div class="mb-1 flex items-center justify-between">
				<span class="text-xs font-medium text-gray-500">Time Progress</span>
				<span class="text-xs font-semibold text-orange-600">{timeProgress}%</span>
			</div>
			<div class="h-2 overflow-hidden rounded-full bg-gray-200">
				<div
					class="h-2 rounded-full bg-gradient-to-r from-orange-400 to-red-500"
					style="width: {timeProgress}%"
				></div>
			</div>
		</div>

		<!-- Date Information -->
		<div class="mb-5 grid grid-cols-2 gap-4">
			<div class="rounded-lg bg-gray-50 p-3">
				<div class="mb-1 flex items-center text-gray-500">
					<Calendar size={16} class="mr-1" />
					<span class="text-xs">Period</span>
				</div>
				<p class="text-sm text-gray-700">
					{startDateFormatted} - {endDateFormatted}
				</p>
			</div>

			<div class="rounded-lg bg-gray-50 p-3">
				<div class="mb-1 flex items-center text-gray-500">
					<Clock size={16} class="mr-1" />
					<span class="text-xs">Remaining</span>
				</div>
				<p class="text-sm font-medium text-gray-700">
					{remainingDays} days
				</p>
			</div>
		</div>

		<!-- Show More/Less Button -->
		<button
			class="flex w-full items-center justify-center rounded-lg bg-gray-100 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-200"
			on:click={() => (showDetails = !showDetails)}
		>
			<span class="mr-1 text-sm font-medium">{showDetails ? 'Show Less' : 'Show More Details'}</span
			>
			{#if showDetails}
				<ChevronUp size={16} />
			{:else}
				<ChevronDown size={16} />
			{/if}
		</button>

		{#if showDetails}
			<!-- STL Information (Expandable) -->
			{#if salesTarget.stlId}
				<div class="mt-5 rounded-lg bg-gray-50 p-3">
					<button
						class="flex w-full items-center justify-between text-gray-700"
						on:click={() => (showStlInfo = !showStlInfo)}
					>
						<div class="flex items-center">
							<User size={16} class="mr-1" />
							<span class="text-sm font-medium">Sales Team Lead (STL)</span>
						</div>
						{#if showStlInfo}
							<ChevronUp size={16} />
						{:else}
							<ChevronDown size={16} />
						{/if}
					</button>

					{#if showStlInfo}
						<div class="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
							<div>
								<p class="text-xs text-gray-500">Name</p>
								<p class="text-sm font-medium text-gray-800">{salesTarget.stl.username}</p>
							</div>
							<div>
								<p class="text-xs text-gray-500">Email</p>
								<p class="text-sm font-medium text-gray-800">{salesTarget.stl.email}</p>
							</div>
							<div>
								<p class="text-xs text-gray-500">Phone</p>
								<p class="text-sm font-medium text-gray-800">{salesTarget.stl.phoneNumber}</p>
							</div>
							<div>
								<p class="text-xs text-gray-500">Status</p>
								<p class="text-sm font-medium text-gray-800">{salesTarget.stl.status}</p>
							</div>
						</div>
					{/if}
				</div>
			{/if}

			<!-- Additional Information (Expandable) -->
			<div class="mt-5 rounded-lg bg-gray-50 p-3">
				<button
					class="flex w-full items-center justify-between text-gray-700"
					on:click={() => (showAdditionalInfo = !showAdditionalInfo)}
				>
					<div class="flex items-center">
						<FileText size={16} class="mr-1" />
						<span class="text-sm font-medium">Additional Information</span>
					</div>
					{#if showAdditionalInfo}
						<ChevronUp size={16} />
					{:else}
						<ChevronDown size={16} />
					{/if}
				</button>

				{#if showAdditionalInfo}
					<div class="mt-3 grid grid-cols-2 gap-2">
						<div>
							<p class="text-xs text-gray-500">Target ID</p>
							<p class="truncate text-xs font-medium text-gray-800">{salesTarget._id}</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">Created At</p>
							<p class="text-xs font-medium text-gray-800">{createdAtFormatted}</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">Updated At</p>
							<p class="text-xs font-medium text-gray-800">{updatedAtFormatted}</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">Current Status</p>
							<p class="text-xs font-medium text-gray-800">
								{remainingDays === 0 ? 'COMPLETED' : 'ACTIVE'}
							</p>
						</div>
					</div>
				{/if}
			</div>

			<!-- Performance Metrics (Expandable) -->
			<div class="mt-5 rounded-lg bg-gray-50 p-3">
				<button
					class="flex w-full items-center justify-between text-gray-700"
					on:click={() => (showPerformanceMetrics = !showPerformanceMetrics)}
				>
					<div class="flex items-center">
						<Briefcase size={16} class="mr-1" />
						<span class="text-sm font-medium">Performance Metrics</span>
					</div>
					{#if showPerformanceMetrics}
						<ChevronUp size={16} />
					{:else}
						<ChevronDown size={16} />
					{/if}
				</button>

				{#if showPerformanceMetrics}
					<div class="mt-3 grid grid-cols-2 gap-2">
						<div>
							<p class="text-xs text-gray-500">Target/Day Required</p>
							<p class="text-xs font-medium text-gray-800">
								Rs {(salesTarget.salesTargetValue / daysTotal).toFixed(2)}
							</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">Remaining Target</p>
							<p class="text-xs font-medium text-gray-800">
								Rs {(
									salesTarget.salesTargetValue - (salesTarget.achievement || 0)
								).toLocaleString()}
							</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">Daily Target (Remaining)</p>
							<p class="text-xs font-medium text-gray-800">
								Rs {remainingDays > 0
									? (
											(salesTarget.salesTargetValue - (salesTarget.achievement || 0)) /
											remainingDays
										).toFixed(2)
									: '0.00'}
							</p>
						</div>
						<div>
							<p class="text-xs text-gray-500">Avg. Achievement/Day</p>
							<p class="text-xs font-medium text-gray-800">
								Rs {daysPassed > 0
									? ((salesTarget.achievement || 0) / daysPassed).toFixed(2)
									: '0.00'}
							</p>
						</div>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</div>
