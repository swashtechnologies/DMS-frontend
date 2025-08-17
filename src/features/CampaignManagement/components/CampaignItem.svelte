<!-- 
  CampaignItem.svelte
  A modernized component to display campaign information with details about scheme type, 
  product categories, and date ranges.
-->

<script>
	import { format } from 'date-fns';
	import { createEventDispatcher } from 'svelte';
	import { Calendar, Gift, Tag, Store, Trash2, Package, AlertCircle } from 'lucide-svelte';

	// Set up event dispatcher for delete event
	const dispatch = createEventDispatcher();

	// Campaign data passed as a prop
	export let campaign = {};
	// Optional prop to show/hide delete button
	export let showDeleteOption = true;

	// Format date to a readable format
	const formatDate = (dateString) => {
		try {
			const date = new Date(dateString);
			return format(date, 'MMM dd, yyyy');
		} catch (error) {
			return 'Invalid date';
		}
	};

	// Function to handle delete button click
	function handleDelete() {
		dispatch('delete', { id: campaign._id });
	}

	// Determine the campaign status (active, expired, upcoming)
	$: campaignStatus = (() => {
		const now = new Date();
		const startDate = new Date(campaign.startDate);
		const endDate = new Date(campaign.endDate);

		if (now < startDate) return 'UPCOMING';
		if (now > endDate) return 'EXPIRED';
		return campaign.status;
	})();

	// Get a user-friendly description of the scheme
	$: schemeDescription = (() => {
		if (!campaign.scheme) return 'No scheme details';

		const { type } = campaign.scheme;

		switch (type) {
			case 'DISCOUNT':
				const { discountType, discountValue } = campaign.scheme;
				return discountType === 'FLAT'
					? `Flat discount of ${discountValue} off`
					: `${discountValue}% off`;

			case 'QUANTITY':
				const { minQty, bonusQty } = campaign.scheme;
				return `Buy ${minQty}, get ${bonusQty} free`;

			case 'BOGO':
				return 'Buy one, get one free';

			case 'BUY_X_GET_Y':
				const { buyQuantity, getQuantity } = campaign.scheme;
				return `Buy ${buyQuantity}, get ${getQuantity} free`;

			default:
				return 'Unknown scheme type';
		}
	})();

	// Get status color class and icon color
	$: statusConfig = (() => {
		switch (campaignStatus) {
			case 'ACTIVE':
				return {
					textColor: 'text-emerald-700',
					bgColor: 'bg-emerald-100',
					borderColor: 'border-emerald-200',
					gradientFrom: 'from-emerald-400',
					gradientTo: 'to-green-500',
					shadowColor: 'shadow-emerald-100'
				};
			case 'INACTIVE':
				return {
					textColor: 'text-slate-700',
					bgColor: 'bg-slate-100',
					borderColor: 'border-slate-200',
					gradientFrom: 'from-slate-400',
					gradientTo: 'to-slate-500',
					shadowColor: 'shadow-slate-100'
				};
			case 'UPCOMING':
				return {
					textColor: 'text-blue-700',
					bgColor: 'bg-blue-100',
					borderColor: 'border-blue-200',
					gradientFrom: 'from-blue-400',
					gradientTo: 'to-indigo-500',
					shadowColor: 'shadow-blue-100'
				};
			case 'EXPIRED':
				return {
					textColor: 'text-rose-700',
					bgColor: 'bg-rose-100',
					borderColor: 'border-rose-200',
					gradientFrom: 'from-rose-400',
					gradientTo: 'to-red-500',
					shadowColor: 'shadow-rose-100'
				};
			default:
				return {
					textColor: 'text-slate-700',
					bgColor: 'bg-slate-100',
					borderColor: 'border-slate-200',
					gradientFrom: 'from-slate-400',
					gradientTo: 'to-slate-500',
					shadowColor: 'shadow-slate-100'
				};
		}
	})();
</script>

<div
	class="relative overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg
		backdrop-blur-sm transition-all duration-300 hover:shadow-2xl"
	style="background: linear-gradient(to bottom, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.8)); 
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.05), 
		0 0 0 1px rgba(255, 255, 255, 0.6) inset;"
>
	<!-- Status accent bar -->
	<div
		class="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r {statusConfig.gradientFrom} {statusConfig.gradientTo}"
	></div>

	<div class="p-6">
		<!-- Header section with title, status badge and delete button -->
		<div class="flex items-start justify-between">
			<div class="flex-1">
				<div class="flex items-center space-x-3">
					<h3 class="text-xl font-bold text-slate-800">{campaign.name}</h3>
					<span
						class="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide
						{statusConfig.bgColor} {statusConfig.textColor} ring-1 ring-slate-200 ring-inset"
					>
						{campaignStatus}
					</span>
				</div>
				<p class="mt-1 flex items-center text-sm font-medium text-slate-500">
					<Tag size={14} class="mr-1.5 inline text-slate-400" />
					{campaign.code}
				</p>
			</div>

			{#if showDeleteOption}
				<button
					on:click|stopPropagation={handleDelete}
					class="group rounded-full p-2 text-slate-400 transition-all
						hover:bg-rose-50 hover:text-rose-500 hover:shadow-md"
					aria-label="Delete campaign"
					title="Delete campaign"
				>
					<Trash2 size={16} class="transition-all" />
				</button>
			{/if}
		</div>
	</div>

	<div class="mt-2 space-y-5 px-6 pb-6">
		<!-- Description with fancy left border -->
		<div
			class="rounded-r-lg border-l-4 border-indigo-500 bg-gradient-to-r from-indigo-50
			to-indigo-50/30 px-4 py-3 {statusConfig.shadowColor} shadow-sm"
		>
			<p class="text-sm text-slate-700">{campaign.description || 'No description provided'}</p>
		</div>

		<!-- Scheme card with glassmorphism effect -->
		<div
			class="rounded-xl border border-slate-100 bg-gradient-to-br
			from-indigo-50/80 to-purple-50/80 px-5 py-4 shadow-sm
			backdrop-blur-sm transition-all hover:shadow-md"
			style="box-shadow: 0 4px 15px rgba(79, 70, 229, 0.08), 0 1px 2px rgba(0, 0, 0, 0.03);"
		>
			<div class="flex items-center">
				<div
					class="mr-3 flex h-10 w-10 items-center justify-center rounded-full
					bg-gradient-to-br from-indigo-100 to-indigo-200 shadow-inner shadow-indigo-100"
				>
					<Gift size={18} class="text-indigo-600" />
				</div>
				<div>
					<p class="text-xs font-semibold tracking-wide text-indigo-600 uppercase">
						Promotion Scheme
					</p>
					<p class="text-sm font-bold text-slate-800">{schemeDescription}</p>
				</div>
			</div>
		</div>

		<!-- Info Grid with improved cards -->
		<div class="grid grid-cols-2 gap-4">
			<!-- Date Range -->
			<div
				class="rounded-xl border border-slate-100 bg-white/80 px-4 py-3
				shadow-sm backdrop-blur-sm transition-all hover:shadow-md"
				style="box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03), 0 0 1px rgba(0, 0, 0, 0.1);"
			>
				<div class="flex items-center">
					<Calendar size={14} class="mr-2 text-slate-500" />
					<p class="text-xs font-semibold tracking-wide text-slate-500 uppercase">
						Campaign Period
					</p>
				</div>
				<p class="mt-1.5 ml-6 text-sm font-medium text-slate-800">
					{formatDate(campaign.startDate)} - {formatDate(campaign.endDate)}
				</p>
			</div>

			<!-- Outlet -->
			<div
				class="rounded-xl border border-slate-100 bg-white/80 px-4 py-3
				shadow-sm backdrop-blur-sm transition-all hover:shadow-md"
				style="box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03), 0 0 1px rgba(0, 0, 0, 0.1);"
			>
				<div class="flex items-center">
					<Store size={14} class="mr-2 text-slate-500" />
					<p class="text-xs font-semibold tracking-wide text-slate-500 uppercase">Outlet</p>
				</div>
				<p class="mt-1.5 ml-6 text-sm font-medium text-slate-800">
					{campaign.outletCategory || campaign.outletChannel || 'None specified'}
				</p>
			</div>
		</div>

		<!-- Product Categories with improved styling -->
		{#if campaign.productCategories && campaign.productCategories.length > 0}
			<div class="mt-2">
				<p
					class="mb-2.5 flex items-center text-xs font-semibold tracking-wide text-slate-500 uppercase"
				>
					<Package size={14} class="mr-1.5 text-slate-500" />
					Product Categories
				</p>
				<div class="flex flex-wrap gap-2">
					{#each campaign.productCategories as category}
						<span
							class="rounded-full border border-purple-100 bg-gradient-to-r
							from-purple-100 to-purple-50 px-3 py-1 text-xs font-medium text-purple-700 shadow-sm
							transition-all hover:shadow"
						>
							{category.name}
						</span>
					{/each}
				</div>
			</div>
		{:else}
			<div class="mt-2 flex items-center text-xs text-slate-500">
				<AlertCircle size={14} class="mr-1.5" />
				No product categories specified
			</div>
		{/if}

		<!-- Products with improved styling -->
		{#if campaign.products && campaign.products.length > 0}
			<div class="mt-2">
				<p
					class="mb-2.5 flex items-center text-xs font-semibold tracking-wide text-slate-500 uppercase"
				>
					<Tag size={14} class="mr-1.5 text-slate-500" />
					Products
				</p>
				<div class="flex flex-wrap gap-2">
					{#each campaign.products as product}
						<span
							class="rounded-full border border-sky-100 bg-gradient-to-r
							from-sky-100 to-sky-50 px-3 py-1 text-xs font-medium text-sky-700 shadow-sm
							transition-all hover:shadow"
						>
							{product.name || 'Unknown product'}
						</span>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</div>
