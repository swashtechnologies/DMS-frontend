<!-- SearchableDropdown.svelte -->
<script lang="ts">
	import { createEventDispatcher, onMount, onDestroy } from 'svelte';
	import { fade } from 'svelte/transition';
	import { clickOutside } from '$lib/ClickOutside';
	import { browser } from '$app/environment';

	// Props with TypeScript interfaces
	interface Option {
		value: string | number;
		label: string;
		disabled?: boolean;
	}

	export let options: Option[] = [];
	export let value: string | number | null = null;
	export let placeholder = 'Select an option...';
	export let searchPlaceholder = 'Type to search...';
	export let disabled = false;
	export let required = false;
	export let name = '';
	export let id = '';
	export let clearable = true;
	export let loading = false;
	export let noOptionsMessage = 'No options found';
	export let className = '';
	export let maxHeight = '300px'; // Added prop for configurable max height
	export let label = ''; // New prop for the label
	export let labelClassName = ''; // Class for styling the label

	// Internal state
	let isOpen = false;
	let searchTerm = '';
	let selectedIndex = -1;
	let dropdownElement: HTMLDivElement;
	let searchInput: HTMLInputElement;
	let optionElements: HTMLDivElement[] = [];
	let optionsContainer: HTMLDivElement;
	let internalValue = value; // Track internal value separately for better binding control
	let inputId = id || `dropdown-${Math.random().toString(36).substring(2, 9)}`;

	const dispatch = createEventDispatcher();

	$: filteredOptions = options.filter((option) =>
		option.label.toLowerCase().includes(searchTerm.toLowerCase())
	);

	$: selectedOption = options.find((opt) => opt.value === internalValue);

	// Update internal value when external value changes
	$: if (value !== internalValue) {
		internalValue = value;
	}

	// Handle keyboard navigation
	function handleKeydown(event: KeyboardEvent) {
		if (disabled) return;

		switch (event.key) {
			case 'Enter':
				event.preventDefault();
				if (isOpen && selectedIndex >= 0) {
					selectOption(filteredOptions[selectedIndex]);
				} else {
					toggleDropdown();
				}
				break;
			case 'Escape':
				closeDropdown();
				break;
			case 'ArrowDown':
				event.preventDefault();
				if (!isOpen) {
					openDropdown();
				} else {
					selectedIndex = Math.min(selectedIndex + 1, filteredOptions.length - 1);
					scrollToOption();
				}
				break;
			case 'ArrowUp':
				event.preventDefault();
				if (!isOpen) {
					openDropdown();
				} else {
					selectedIndex = Math.max(selectedIndex - 1, -1);
					scrollToOption();
				}
				break;
		}
	}

	function scrollToOption() {
		if (selectedIndex >= 0 && optionElements[selectedIndex]) {
			optionElements[selectedIndex].scrollIntoView({
				block: 'nearest',
				behavior: 'smooth'
			});
		}
	}

	function selectOption(option: Option) {
		if (option.disabled) return;

		internalValue = option.value;
		value = option.value; // Update the external value
		searchTerm = '';
		closeDropdown();
		dispatch('change', { value: option.value, option });
	}

	function clearSelection(event) {
		event.stopPropagation(); // Prevent toggling dropdown
		internalValue = null;
		value = null; // Update the external value
		searchTerm = '';
		dispatch('change', { value: null, option: null });
	}

	function openDropdown() {
		if (!disabled) {
			isOpen = true;
			selectedIndex = -1;
			setTimeout(() => {
				searchInput?.focus();
				// Position dropdown within viewport if needed
				ensureDropdownVisibility();
			}, 0);
		}
	}

	function closeDropdown() {
		isOpen = false;
		searchTerm = '';
		selectedIndex = -1;
	}

	function toggleDropdown() {
		if (isOpen) {
			closeDropdown();
		} else {
			openDropdown();
		}
	}

	// Ensure dropdown stays within viewport
	function ensureDropdownVisibility() {
		if (!isOpen || !dropdownElement || !browser) return;

		const dropdownMenu = dropdownElement.querySelector('.dropdown-menu') as HTMLElement;
		if (!dropdownMenu) return;

		const rect = dropdownMenu.getBoundingClientRect();
		const viewportHeight = window.innerHeight;

		// If dropdown would go below viewport, show it above the trigger instead
		if (rect.bottom > viewportHeight) {
			dropdownMenu.style.bottom = '100%';
			dropdownMenu.style.top = 'auto';
			dropdownMenu.style.maxHeight = `${Math.min(parseInt(maxHeight), dropdownElement.getBoundingClientRect().top - 10)}px`;
		} else {
			dropdownMenu.style.top = '100%';
			dropdownMenu.style.bottom = 'auto';
			dropdownMenu.style.maxHeight = `${Math.min(parseInt(maxHeight), viewportHeight - rect.top - 10)}px`;
		}
	}

	// Set up event listeners
	onMount(() => {
		if (browser) {
			window.addEventListener('resize', ensureDropdownVisibility);
			window.addEventListener('scroll', ensureDropdownVisibility);
		}
	});

	// Cleanup
	onDestroy(() => {
		if (browser) {
			window.removeEventListener('resize', ensureDropdownVisibility);
			window.removeEventListener('scroll', ensureDropdownVisibility);
		}
	});
</script>

<div class="searchable-dropdown-container {className}">
	<!-- Label - only render if label is provided -->
	{#if label}
		<label for={inputId} class="mb-2 block text-sm font-medium text-gray-700 {labelClassName}">
			{label}
			{#if required}
				<span class="ml-1 text-red-500">*</span>
			{/if}
		</label>
	{/if}

	<div
		class="searchable-dropdown relative"
		bind:this={dropdownElement}
		use:clickOutside
		on:outclick={closeDropdown}
		on:keydown={handleKeydown}
	>
		<!-- Main trigger button -->
		<button
			type="button"
			id={inputId}
			class="dropdown-trigger w-full rounded-md border bg-white px-4 py-2 text-left shadow-sm
				focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none
				{disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-blue-500'}
				{isOpen ? 'border-blue-500' : 'border-gray-300'}"
			on:click={toggleDropdown}
			aria-haspopup="listbox"
			aria-expanded={isOpen}
			aria-labelledby={id}
			{disabled}
		>
			<div class="flex items-center justify-between">
				<span class={!selectedOption ? 'text-gray-500' : ''}>
					{selectedOption ? selectedOption.label : placeholder}
				</span>
				<div class="flex items-center">
					{#if loading}
						<div class="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-blue-500"></div>
					{/if}
					{#if clearable && selectedOption && !disabled}
						<button
							type="button"
							class="clear-button mr-1 rounded-full p-1 hover:bg-gray-100"
							on:click={clearSelection}
							aria-label="Clear selection"
						>
							<svg class="h-4 w-4 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
								<path
									fill-rule="evenodd"
									d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
									clip-rule="evenodd"
								/>
							</svg>
						</button>
					{/if}
					<svg class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
						<path
							fill-rule="evenodd"
							d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
							clip-rule="evenodd"
						/>
					</svg>
				</div>
			</div>
		</button>

		<!-- Dropdown menu -->
		{#if isOpen}
			<div
				class="dropdown-menu absolute z-50 mt-1 w-full rounded-md border border-gray-300 bg-white shadow-lg"
				transition:fade={{ duration: 100 }}
				role="listbox"
			>
				<!-- Search input -->
				<div class="sticky top-0 z-10 border-b border-gray-200 bg-white p-2">
					<input
						type="text"
						bind:this={searchInput}
						bind:value={searchTerm}
						placeholder={searchPlaceholder}
						class="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
				</div>

				<!-- Options list -->
				<div
					bind:this={optionsContainer}
					class="options-container overflow-y-auto"
					style="max-height: calc({maxHeight} - 55px);"
				>
					{#if filteredOptions.length === 0}
						<div class="px-4 py-2 text-sm text-gray-500">
							{noOptionsMessage}
						</div>
					{:else}
						{#each filteredOptions as option, index}
							<div
								bind:this={optionElements[index]}
								class="option cursor-pointer px-4 py-2
								{option.disabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-blue-50'}
								{selectedIndex === index ? 'bg-blue-50' : ''}
								{option.value === internalValue ? 'bg-blue-100' : ''}"
								role="option"
								aria-selected={option.value === internalValue}
								on:click={() => selectOption(option)}
								on:mouseenter={() => (selectedIndex = index)}
							>
								{option.label}
							</div>
						{/each}
					{/if}
				</div>
			</div>
		{/if}

		<!-- Hidden input for form submission -->
		<input type="hidden" {name} value={internalValue ?? ''} {required} />
	</div>
</div>

<style>
	.searchable-dropdown {
		width: 100%;
		min-width: 200px;
	}

	.dropdown-menu {
		max-height: v-bind(maxHeight);
		display: flex;
		flex-direction: column;
	}

	.option {
		transition: background-color 0.15s ease;
	}

	/* Hide clear button on disabled state */
	.dropdown-trigger[disabled] .clear-button {
		display: none;
	}
</style>
