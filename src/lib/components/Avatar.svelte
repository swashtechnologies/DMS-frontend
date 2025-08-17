<!-- Avatar.svelte -->
<script lang="ts">
	export let src: string | null = null;
	export let name: string;
	export let size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md';
	export let status: 'online' | 'offline' | 'busy' | 'away' | null = null;

	const sizes = {
		xs: 'w-6 h-6 text-xs',
		sm: 'w-8 h-8 text-sm',
		md: 'w-10 h-10 text-base',
		lg: 'w-12 h-12 text-lg',
		xl: 'w-14 h-14 text-xl'
	};

	const statusColors = {
		online: 'bg-green-400',
		offline: 'bg-gray-400',
		busy: 'bg-red-400',
		away: 'bg-yellow-400'
	};

	function getInitials(name: string) {
		return name
			.split(' ')
			.map((word) => word[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);
	}
</script>

<div class="relative inline-block">
	<div class="{sizes[size]} flex items-center justify-center overflow-hidden rounded-full">
		{#if src}
			<img {src} alt={name} class="h-full w-full object-cover" />
		{:else}
			<div class="flex h-full w-full items-center justify-center bg-gray-200 text-gray-600">
				{getInitials(name)}
			</div>
		{/if}
	</div>
	{#if status}
		<span
			class="absolute right-0 bottom-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white
                   {statusColors[status]}"
		/>
	{/if}
</div>
