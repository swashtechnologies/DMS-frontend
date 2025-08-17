<!-- SubsectionAccordion.svelte -->
<script>
	import { ChevronDown } from 'lucide-svelte';
	import { slide } from 'svelte/transition';
	import { createEventDispatcher } from 'svelte';

	export let subsection;
	export let isExpanded = false;
	export let activeItem = null;

	const dispatch = createEventDispatcher();
	console.log(activeItem);
</script>

<div class="mb-4">
	<button
		class="flex w-full items-center justify-between rounded-lg bg-gray-50 px-4 py-3 transition-all hover:bg-gray-100"
		on:click={() => dispatch('toggle')}
	>
		<span class="font-medium text-gray-700">{subsection.label}</span>
		<ChevronDown
			class="h-5 w-5 text-gray-400 transition-transform duration-200"
			style="transform: rotate({isExpanded ? '180deg' : '0deg'})"
		/>
	</button>

	{#if isExpanded}
		<div class="mt-2 grid gap-2 px-2" transition:slide={{ duration: 200 }}>
			{#each subsection.items as item}
				<button
					class="group relative rounded-lg p-3 transition-all hover:bg-gray-50"
					class:active-item={activeItem === item}
					on:click={() => dispatch('itemSelect', { section: subsection.label, item })}
				>
					<!-- Hover indicator -->
					<div
						class="absolute top-0 left-0 h-full w-1 rounded-l-lg bg-blue-500 opacity-0 transition-opacity group-hover:opacity-100"
						class:opacity-100={activeItem === item}
					></div>

					<!-- Content wrapper -->
					<div class="flex items-center space-x-3 pl-2">
						<!-- Icon placeholder (you can customize this) -->
						<div
							class="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 group-hover:bg-blue-50 group-hover:text-blue-600"
							class:bg-blue-50={activeItem === item}
							class:text-blue-600={activeItem === item}
						>
							<span class="text-sm">{item.label[0]}</span>
						</div>

						<!-- Item text -->
						<span
							class="text-sm text-gray-600 group-hover:text-gray-900"
							class:text-gray-900={activeItem === item}
						>
							{item.label}
						</span>
					</div>
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.active-item {
		background-color: rgb(243 244 246);
	}
</style>
