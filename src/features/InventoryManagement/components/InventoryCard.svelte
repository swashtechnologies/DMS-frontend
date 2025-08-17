<script>
	export let item = {};

	// Map the nested API structure to the expected properties
	$: productId = item.product || {};
	$: tenantId = item.tenant || {};
	$: supplierId = item.supplier || {};
	$: distributorId = item.distributor || {};

	// Calculate available stock
	$: availableStock = item.currentStock - item.reservedStock;

	// Determine if stock level is critically low (below reorder level)
	$: isLowStock = item.reorderLevel ? availableStock <= item.reorderLevel : availableStock <= 10;

	// Determine days until expiry
	$: daysUntilExpiry = item.expiryDate ? getDaysUntilExpiry(item.expiryDate) : null;
	$: isNearExpiry = daysUntilExpiry !== null && daysUntilExpiry <= 30;

	// Format date to be more readable
	const formatDate = (dateString) => {
		if (!dateString) return 'N/A';
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	};

	// Calculate days until expiry
	const getDaysUntilExpiry = (expiryDate) => {
		const today = new Date();
		const expiry = new Date(expiryDate);
		const diffTime = expiry - today;
		return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
	};
</script>

<div
	class="mb-6 w-full overflow-hidden rounded-2xl border border-black/5 bg-white shadow-lg transition-all duration-300 hover:translate-y-[-4px] hover:shadow-xl"
>
	<div class="bg-gradient-to-r from-blue-700 to-blue-500 p-6 text-white">
		<div class="flex flex-col items-start justify-between md:flex-row">
			<div class="flex-1">
				<h3 class="m-0 mb-3 text-2xl font-semibold tracking-tight">
					{productId.name || 'Product Name'}
				</h3>
				<div class="mt-2 flex flex-wrap gap-2">
					<span
						class="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-md"
						>Batch {item.batch}</span
					>
					{#if isLowStock}
						<span
							class="inline-flex items-center rounded-full bg-red-500/15 px-3 py-1 text-xs font-medium text-red-400"
							>Low Stock</span
						>
					{/if}
					{#if isNearExpiry}
						<span
							class="inline-flex items-center rounded-full bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-400"
							>Expires in {daysUntilExpiry} days</span
						>
					{/if}
				</div>
			</div>
			<div
				class="mt-4 flex flex-col items-center self-start rounded-xl border border-white/10 bg-white/10 p-3 backdrop-blur-md md:mt-0 md:p-4"
			>
				<span class="mb-1 text-xs tracking-wider uppercase opacity-80">Total Value</span>
				<span class="text-2xl font-bold">${productId.mrp * item.currentStock || '0.00'}</span>
			</div>
		</div>
	</div>

	<div class="p-6">
		<div class="grid gap-6 md:grid-cols-2">
			<div class="md:col-span-2">
				<h4 class="m-0 mb-4 text-sm font-semibold tracking-wider text-slate-400 uppercase">
					Details
				</h4>
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
					<div class="flex flex-col">
						<span class="mb-1 text-xs text-slate-500">Tenant</span>
						<span class="text-sm font-medium text-slate-800">{tenantId.name || 'N/A'}</span>
					</div>
					<div class="flex flex-col">
						<span class="mb-1 text-xs text-slate-500">Supplier</span>
						<span class="text-sm font-medium text-slate-800">{supplierId.name || 'N/A'}</span>
					</div>
					<div class="flex flex-col">
						<span class="mb-1 text-xs text-slate-500">Distributor</span>
						<span class="text-sm font-medium text-slate-800">{distributorId.username || 'N/A'}</span
						>
					</div>
					<div class="flex flex-col">
						<span class="mb-1 text-xs text-slate-500">Warehouse</span>
						<span class="text-sm font-medium text-slate-800">{item.warehouseName || 'N/A'}</span>
					</div>
				</div>
			</div>

			<div class="rounded-xl border border-slate-100 bg-slate-50 p-5">
				<h4 class="m-0 mb-4 text-sm font-semibold tracking-wider text-slate-400 uppercase">
					Inventory
				</h4>
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
					<div
						class="flex flex-col items-center rounded-lg bg-white p-4 text-center shadow-sm transition-transform duration-200 hover:translate-y-[-2px]"
					>
						<span class="mb-1.5 text-2xl font-bold text-slate-900">{item.currentStock}</span>
						<span class="text-xs tracking-wider text-slate-500 uppercase">Current</span>
					</div>
					<div
						class="flex flex-col items-center rounded-lg bg-white p-4 text-center shadow-sm transition-transform duration-200 hover:translate-y-[-2px]"
					>
						<span class="mb-1.5 text-2xl font-bold text-slate-900">{item.reservedStock}</span>
						<span class="text-xs tracking-wider text-slate-500 uppercase">Reserved</span>
					</div>
					<div
						class="flex flex-col items-center rounded-lg bg-white p-4 text-center shadow-sm transition-transform duration-200 hover:translate-y-[-2px]"
					>
						<span class="text-2xl font-bold {isLowStock ? 'text-red-500' : 'text-slate-900'} mb-1.5"
							>{availableStock}</span
						>
						<span class="text-xs tracking-wider text-slate-500 uppercase">Available</span>
					</div>
				</div>
			</div>

			<div class="rounded-xl border border-slate-100 bg-slate-50 p-5">
				<h4 class="m-0 mb-4 text-sm font-semibold tracking-wider text-slate-400 uppercase">
					Timeline
				</h4>
				<div class="relative flex flex-col">
					<div class="mb-6 flex items-center">
						<div
							class="z-10 mr-3 flex h-8 w-8 items-center justify-center rounded-full border-2 border-blue-500 bg-blue-100"
						>
							<div class="h-3 w-3 rounded-full bg-blue-500"></div>
						</div>
						<div class="flex flex-col">
							<span class="mb-0.5 text-xs text-slate-500">Manufactured</span>
							<span class="text-sm font-medium text-slate-800"
								>{formatDate(item.manufacturedDate)}</span
							>
						</div>
					</div>
					<div
						class="absolute top-8 bottom-8 left-4 w-0.5 -translate-x-1/2 transform bg-slate-200"
					></div>
					<div class="flex items-center">
						<div
							class="z-10 mr-3 flex h-8 w-8 items-center justify-center rounded-full border-2 {isNearExpiry
								? 'border-amber-500 bg-amber-100'
								: 'border-sky-500 bg-sky-100'}"
						>
							<div
								class="h-3 w-3 rounded-full {isNearExpiry ? 'bg-amber-500' : 'bg-sky-500'}"
							></div>
						</div>
						<div class="flex flex-col">
							<span class="mb-0.5 text-xs text-slate-500">Expires</span>
							<span
								class="text-sm {isNearExpiry
									? 'font-semibold text-amber-500'
									: 'font-medium text-slate-800'}">{formatDate(item.expiryDate)}</span
							>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
