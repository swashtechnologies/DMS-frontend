<script>
	import { createEventDispatcher, tick } from 'svelte';
	import { fade, slide } from 'svelte/transition';
	import { ChevronRight, Search, XCircle } from 'lucide-svelte';

	export let searchResults = [];
	export let isLoading = false;
	export let maxHeight = '350px';
	export let highlightIndex = -1;

	let resultsContainer;

	const dispatch = createEventDispatcher();

	function handleSelect(result, index) {
		dispatch('select', { result, index });
	}

	function handleKeydown(event, result, index) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			handleSelect(result, index);
		}
	}

	// Scroll highlighted item into view when navigating with keyboard
	$: if (highlightIndex >= 0 && resultsContainer) {
		tick().then(() => {
			const highlighted = resultsContainer.querySelector(`[data-index="${highlightIndex}"]`);
			if (highlighted) {
				highlighted.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
			}
		});
	}
</script>

<div
	class="absolute top-full left-0 z-50 mt-2 w-full max-w-md rounded-lg border border-gray-200 bg-white py-1 shadow-xl"
	transition:fade={{ duration: 150 }}
	role="listbox"
	aria-label="Search results"
>
	<!-- Scrollable Container for Results -->
	<div class="overflow-y-auto" style="max-height: {maxHeight}" bind:this={resultsContainer}>
		{#if isLoading}
			<div class="flex items-center justify-center p-6 text-gray-500">
				<div class="mr-2 animate-spin">
					<svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
						<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"
						></circle>
						<path
							class="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
						></path>
					</svg>
				</div>
				<span>Searching...</span>
			</div>
		{:else if searchResults.length === 0}
			<div class="flex flex-col items-center justify-center p-6 text-gray-500">
				<XCircle class="mb-2 h-6 w-6 text-gray-400" />
				<p>No results found</p>
			</div>
		{:else}
			{#each searchResults as result, index}
				<button
					class="flex w-full items-center px-4 py-3 text-left transition-colors hover:bg-gray-50 focus:bg-gray-50 focus:outline-none {highlightIndex ===
					index
						? 'bg-blue-50'
						: ''}"
					on:click={() => handleSelect(result, index)}
					on:keydown={(e) => handleKeydown(e, result, index)}
					role="option"
					aria-selected={highlightIndex === index}
					data-index={index}
					tabindex="0"
				>
					<div class="flex-1">
						<div class="mb-0.5 line-clamp-1 font-medium text-gray-900">
							{result.type === 'subsection' ? result.subsection : result.item?.label || 'Untitled'}
						</div>
						<div class="flex items-center text-xs text-gray-500">
							{#if result.section}
								<span class="max-w-[150px] truncate">{result.section}</span>
								<ChevronRight class="mx-1 h-3 w-3 flex-shrink-0" />
							{/if}
							{#if result.subsection && result.type !== 'subsection'}
								<span class="max-w-[150px] truncate">{result.subsection}</span>
							{/if}
						</div>
					</div>
					<div class="ml-2 flex-shrink-0 text-gray-400">
						<ChevronRight class="h-4 w-4" />
					</div>
				</button>
			{/each}
		{/if}
	</div>
</div>
