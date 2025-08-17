<!-- SidebarItem.svelte -->
<script>
	export let icon;
	export let label;
	export let isSelected = false;
	export let hasNotification = false;
	export let notificationCount = 0;
</script>

<button
	class="group relative flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-300 ease-in-out
    {isSelected
		? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
		: 'text-gray-600 hover:bg-blue-50'}"
	on:click
>
	<div class="relative">
		<svelte:component
			this={icon}
			class="h-6 w-6 transform transition-transform duration-300 ease-in-out group-hover:scale-110
            {isSelected ? 'drop-shadow-lg' : ''}"
		/>

		{#if hasNotification}
			<span
				class="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white"
			>
				{notificationCount > 9 ? '9+' : notificationCount}
			</span>
		{/if}
	</div>

	<!-- Enhanced Tooltip -->
	<div
		class="absolute left-full ml-4 scale-95 opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100"
	>
		<div class="relative">
			<div class="absolute top-1/2 -left-1 h-2 w-2 -translate-y-1/2 rotate-45 bg-gray-800"></div>
			<div
				class="rounded-md bg-gray-800 px-3 py-2 text-sm font-medium whitespace-nowrap text-white shadow-lg"
			>
				{label}
			</div>
		</div>
	</div>
</button>
