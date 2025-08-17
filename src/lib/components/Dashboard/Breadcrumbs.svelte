
<script>
	import { Home, ChevronRight } from 'lucide-svelte';

	export let stack = [];
	export let current = { role: null };
	export let onDrillUp;

	function getRoleName(role) {
		return role || 'Unknown';
	}
</script>

<div
	class="mb-4 flex flex-wrap items-center overflow-x-auto rounded-lg border border-gray-200 bg-white px-1 py-3 shadow-sm"
>
	<!-- Home button -->
	<button
		class="flex items-center rounded-md px-3 py-1 font-medium text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800"
		on:click={() => onDrillUp(-1)}
	>
		<Home class="mr-2 h-4 w-4" />
		<span>Home</span>
	</button>

	{#if stack.length > 0 || current.role}
		<ChevronRight class="mx-1 h-4 w-4 text-gray-400" />
	{/if}

	<!-- Stack items -->
	{#each stack as item, index}
		<button
			class="flex items-center rounded-md px-3 py-1 text-gray-600 transition-colors hover:bg-blue-50 hover:text-blue-600"
			on:click={() => onDrillUp(index)}
		>
			<span>{getRoleName(item.role)}</span>
		</button>
		<ChevronRight class="mx-1 h-4 w-4 text-gray-400" />
	{/each}

	<!-- Current item -->
	{#if current.role}
		<span class="px-3 py-1 font-semibold text-gray-800">
			{getRoleName(current.role)}
		</span>
	{/if}
</div>
