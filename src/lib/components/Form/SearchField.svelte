<!-- DebouncedSearch.svelte -->
<script lang="ts">
	import { onDestroy } from 'svelte';
	import { createEventDispatcher } from 'svelte';

	const dispatch = createEventDispatcher<{
		search: string;
		change: string;
		clear: void;
	}>();

	// Props
	export let value = '';
	export let placeholder = 'Search...';
	export let debounceMs = 300;
	export let minLength = 0;
	export let clearable = true;
	export let loading = false;
	export let size: 'sm' | 'md' | 'lg' = 'md';

	// Internal state
	let inputValue = value;
	let timeoutId: ReturnType<typeof setTimeout> | null = null;
	let inputElement: HTMLInputElement;
	let focused = false;

	// Sizes configuration
	const sizes = {
		sm: 'px-3 py-1.5 text-sm',
		md: 'px-4 py-2',
		lg: 'px-4 py-2.5 text-lg'
	};

	// Clear timeout on component destroy
	onDestroy(() => {
		if (timeoutId) clearTimeout(timeoutId);
	});

	// Handle input changes with debounce
	function handleInput(event: Event) {
		const target = event.target as HTMLInputElement;
		inputValue = target.value;

		// Clear existing timeout
		if (timeoutId) clearTimeout(timeoutId);

		// Dispatch change event immediately
		dispatch('change', inputValue);

		// Only create timeout if value meets minimum length
		if (inputValue.length >= minLength) {
			timeoutId = setTimeout(() => {
				value = inputValue;
				dispatch('search', inputValue);
			}, debounceMs);
		}
	}

	// Handle clear button click
	function handleClear() {
		inputValue = '';
		value = '';
		dispatch('clear');
		dispatch('change', '');
		dispatch('search', '');
		inputElement.focus();
	}

	// Update internal value when prop changes
	$: if (value !== inputValue) inputValue = value;
</script>

<div class="group relative">
	<!-- Search icon -->
	<div class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400">
		<span class="material-icons" style="font-size: 20px;">search</span>
	</div>

	<!-- Input field -->
	<input
		bind:this={inputElement}
		type="text"
		{placeholder}
		bind:value={inputValue}
		on:input={handleInput}
		on:focus={() => (focused = true)}
		on:blur={() => (focused = false)}
		class="w-full pl-10 pr-{clearable || loading ? '10' : '4'} rounded-lg
             border-2 border-gray-200 bg-white
             transition-all duration-200 outline-none
             focus:border-blue-500 focus:ring-2 focus:ring-blue-200
             disabled:cursor-not-allowed disabled:bg-gray-50
             {sizes[size]}"
	/>

	<!-- Loading spinner or clear button -->
	{#if (clearable && inputValue) || loading}
		<div class="absolute top-1/2 right-3 flex -translate-y-1/2 items-center">
			{#if loading}
				<div class="animate-spin">
					<span class="material-icons text-gray-400" style="font-size: 20px;"> sync </span>
				</div>
			{:else if inputValue}
				<button
					type="button"
					class="text-gray-400 hover:text-gray-600 focus:outline-none"
					on:click={handleClear}
				>
					<span class="material-icons" style="font-size: 20px;">close</span>
				</button>
			{/if}
		</div>
	{/if}
</div>
