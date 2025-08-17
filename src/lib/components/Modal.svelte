<!-- Modal.svelte -->
<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { createEventDispatcher } from 'svelte';
	// Props
	export let isOpen = false;
	export let title = '';
	export let showCloseButton = true;
	export let width = 'max-w-md';
	export let closeOnClickOutside = true;
	export let closeOnEscape = true;
	export let theme = 'light'; // 'primary' | 'dark' | 'light'
	// Event dispatcher
	const dispatch = createEventDispatcher();
	// Theme classes
	const themeClasses = {
		primary: {
			background: 'bg-gradient-to-br from-pink-50 to-white',
			header: 'bg-gradient-to-r from-pink-500 to-purple-500',
			title: 'text-white',
			border: 'border-pink-100',
			close: 'text-white hover:bg-white/20',
			shadow: 'shadow-xl shadow-pink-500/10'
		},
		dark: {
			background: 'bg-gray-900',
			header: 'bg-gray-800',
			title: 'text-white',
			border: 'border-gray-700',
			close: 'text-gray-400 hover:bg-gray-700',
			shadow: 'shadow-xl shadow-black/20'
		},
		light: {
			background: 'bg-white',
			header: 'bg-gray-50',
			title: 'text-gray-800',
			border: 'border-gray-100',
			close: 'text-gray-500 hover:bg-gray-100',
			shadow: 'shadow-xl shadow-gray-200/50'
		}
	};
	// Handle close actions
	function handleClose() {
		dispatch('close');
	}
	function handleKeydown(event: KeyboardEvent) {
		if (closeOnEscape && event.key === 'Escape' && isOpen) {
			handleClose();
		}
	}
	function handleClickOutside(event: MouseEvent) {
		if (closeOnClickOutside && event.target === event.currentTarget) {
			handleClose();
		}
	}
</script>

<svelte:window on:keydown={handleKeydown} />
{#if isOpen}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 backdrop-blur-sm"
		on:click={handleClickOutside}
		transition:fade={{ duration: 200 }}
	>
		<div
			class="relative mx-4 w-full {width} rounded-2xl {themeClasses[theme].background}
           {themeClasses[theme].shadow} border {themeClasses[theme].border}"
			transition:scale={{ duration: 300, start: 0.95, opacity: 0, easing: cubicOut }}
		>
			<!-- Header -->
			<div class="flex items-center justify-between rounded-t-2xl p-5 {themeClasses[theme].header}">
				<h2 class="text-xl font-semibold {themeClasses[theme].title}">{title}</h2>
				{#if showCloseButton}
					<button
						on:click={handleClose}
						class="rounded-full p-1.5 transition-all duration-200 {themeClasses[theme].close}"
						aria-label="Close modal"
					>
						<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>
				{/if}
			</div>
			<!-- Content -->
			<div class="p-6">
				<slot />
			</div>
			<!-- Footer -->
			{#if $$slots.footer}
				<div class="border-t p-5 {themeClasses[theme].border}">
					<slot name="footer" />
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	:global(body.modal-open) {
		overflow: hidden;
	}
</style>
