<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import LoadingSpinner from '../LoadingSpinner.svelte';
	const dispatch = createEventDispatcher();

	export let loading = false;
	export let title = '';
	export let subtitle = '';
	export let variant: 'default' | 'compact' | 'card' | 'minimal' = 'default';

	function handleSubmit(event: Event) {
		event.preventDefault();
		dispatch('submit', event);
	}

	const variants = {
		default: 'p-8 max-w-2xl',
		compact: 'p-6 max-w-xl',
		card: 'p-8 max-w-2xl shadow-2xl',
		minimal: 'p-8 max-w-2xl border-none shadow-none'
	};
</script>

<form
	on:submit={handleSubmit}
	class="relative {variants[variant]} mx-auto rounded-3xl
           border border-white/20 bg-gradient-to-br
           from-white/80 to-white/40
           shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] backdrop-blur-xl
           backdrop-saturate-150
           transition-all duration-300 ease-out
           hover:translate-y-[-2px]
           hover:shadow-[0_8px_32px_0_rgba(31,38,135,0.15)]"
>
	<!-- Glass Effect Overlay -->
	<div class="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/10 to-transparent" />

	<!-- Content Container -->
	<div class="relative z-10">
		<!-- Header Section -->
		{#if title || subtitle}
			<div class="mb-8 w-full text-center">
				{#if title}
					<h2
						class="mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text
                              text-2xl font-semibold text-transparent"
					>
						{title}
					</h2>
				{/if}
				{#if subtitle}
					<p class="text-gray-600/90">{subtitle}</p>
				{/if}
			</div>
		{/if}

		<!-- Form Content -->
		<div class="relative space-y-6">
			<slot />
		</div>

		<!-- Actions Section -->
		<div class="actions">
			<slot name="actions" />
		</div>
	</div>

	<!-- Loading Overlay -->
	{#if loading}
		<div
			class="absolute inset-0 z-50 flex items-center justify-center rounded-3xl
                   bg-white/60 backdrop-blur-md backdrop-saturate-150
                   transition-opacity duration-300"
		>
			<div
				class="rounded-2xl border border-white/40 bg-white/90
                        p-6 shadow-xl backdrop-blur-sm"
			>
				<LoadingSpinner size="lg" color="#3B82F6" />
				<p class="mt-3 text-sm font-medium text-gray-600">Processing...</p>
			</div>
		</div>
	{/if}
</form>

<style>
	/* Modern scrollbar styling */
	form {
		scrollbar-width: thin;
		scrollbar-color: rgba(203, 213, 225, 0.4) transparent;
	}

	form::-webkit-scrollbar {
		width: 6px;
	}

	form::-webkit-scrollbar-track {
		background: transparent;
	}

	form::-webkit-scrollbar-thumb {
		background-color: rgba(203, 213, 225, 0.4);
		border-radius: 8px;
		border: 2px solid transparent;
		background-clip: content-box;
	}

	form::-webkit-scrollbar-thumb:hover {
		background-color: rgba(203, 213, 225, 0.6);
	}

	/* Actions section styling */
	.actions {
		margin-top: 2rem;
		padding-top: 1.5rem;
		border-top: 1px solid rgba(226, 232, 240, 0.3);
		background: linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.05));
	}

	/* Print styles */
	@media print {
		form {
			box-shadow: none !important;
			border: none !important;
			background: white !important;
		}

		.actions {
			border-top-color: #e2e8f0 !important;
		}
	}

	/* Dark mode adjustments */
	@media (prefers-color-scheme: dark) {
		form {
			background: linear-gradient(
				to bottom right,
				rgba(255, 255, 255, 0.1),
				rgba(255, 255, 255, 0.05)
			);
			border-color: rgba(255, 255, 255, 0.1);
		}
	}
</style>
