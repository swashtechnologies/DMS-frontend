<script>
	import { createEventDispatcher, onMount } from 'svelte';
	import FormField from './FormField.svelte';
	import { ChevronDown, X, Check } from 'lucide-svelte';

	const dispatch = createEventDispatcher();

	export let label = '';
	export let value = ''; // Default as string for single selection
	export let required = false;
	export let error = '';
	export let id = '';
	export let options = [];
	export let icon = null;
	export let allowMultiple = false;

	let isOpen = false;
	let dropdownRef;
	let internalValue = allowMultiple ? [] : '';

	// Initialize internal value from the external value
	$: {
		if (allowMultiple) {
			internalValue = Array.isArray(value) ? [...value] : value ? [value] : [];
		} else {
			internalValue = Array.isArray(value) ? value[0] || '' : value;
		}
	}

	// Get selected items for display
	$: selectedItems = allowMultiple
		? internalValue.map((v) => options.find((opt) => opt.value === v)).filter(Boolean)
		: options.find((opt) => opt.value === internalValue);

	function handleSelect(optionValue) {
		if (allowMultiple) {
			const index = internalValue.indexOf(optionValue);
			if (index === -1) {
				internalValue = [...internalValue, optionValue];
			} else {
				internalValue = internalValue.filter((v) => v !== optionValue);
			}
		} else {
			internalValue = optionValue;
			isOpen = false;
		}

		// Update the external value and dispatch change event
		value = allowMultiple ? [...internalValue] : internalValue;
		dispatch('change', value);
	}

	function removeValue(valueToRemove, event) {
		event.stopPropagation();
		if (allowMultiple) {
			internalValue = internalValue.filter((v) => v !== valueToRemove);
			value = [...internalValue]; // Update the external value with a new array reference
		} else {
			internalValue = '';
			value = ''; // Update the external value
		}
		dispatch('change', value);
	}

	// Click outside handling
	function handleClickOutside(event) {
		if (dropdownRef && !dropdownRef.contains(event.target)) {
			isOpen = false;
		}
	}

	onMount(() => {
		document.addEventListener('click', handleClickOutside);
		return () => {
			document.removeEventListener('click', handleClickOutside);
		};
	});
</script>

<div class="relative w-full" bind:this={dropdownRef}>
	{#if label}
		<label for={id} class="mb-2 block text-sm font-medium text-gray-700">
			{label}
			{#if required}
				<span class="ml-1 text-red-500">*</span>
			{/if}
		</label>
	{/if}

	<div
		class="relative cursor-pointer rounded-lg border {error
			? 'border-red-500'
			: isOpen
				? 'border-blue-500 ring-2 ring-blue-500'
				: 'border-gray-200'} bg-white shadow-sm transition-all"
		on:click={() => (isOpen = !isOpen)}
	>
		<div class="flex min-h-12 items-center px-3 py-2">
			{#if icon}
				<svelte:component this={icon} class="mr-2 h-5 w-5 text-gray-400" />
			{/if}

			<div class="flex flex-1 flex-wrap gap-1">
				{#if allowMultiple}
					{#if selectedItems && selectedItems.length > 0}
						{#each selectedItems as item}
							<span
								class="inline-flex items-center rounded-full bg-blue-50 px-2 py-1 text-sm text-blue-700"
							>
								{item.label}
								<button
									type="button"
									on:click={(e) => removeValue(item.value, e)}
									class="ml-1 text-blue-400 hover:text-blue-600"
								>
									<X class="h-3 w-3" />
								</button>
							</span>
						{/each}
					{:else}
						<span class="text-gray-500">Select options</span>
					{/if}
				{:else}
					<span class={selectedItems ? 'text-gray-900' : 'text-gray-500'}>
						{selectedItems ? selectedItems.label : 'Select an option'}
					</span>
				{/if}
			</div>

			<ChevronDown
				class="h-5 w-5 text-gray-400 transition-transform {isOpen ? 'rotate-180' : ''}"
			/>
		</div>
	</div>

	{#if isOpen}
		<div
			class="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
		>
			{#each options as option}
				{@const isSelected = allowMultiple
					? internalValue.includes(option.value)
					: internalValue === option.value}
				<div
					class="flex cursor-pointer items-center px-3 py-2 text-sm {isSelected
						? 'bg-blue-50 text-blue-700'
						: 'hover:bg-gray-50'}"
					on:click={() => handleSelect(option.value)}
				>
					<div class="flex-1">{option.label}</div>
					{#if isSelected}
						<Check class="h-4 w-4 text-blue-500" />
					{/if}
				</div>
			{/each}
		</div>
	{/if}

	{#if error}
		<p class="mt-1 text-sm text-red-500">{error}</p>
	{/if}
</div>
