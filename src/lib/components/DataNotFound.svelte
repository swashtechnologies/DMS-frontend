<script lang="ts">
	export let message = 'No information found';
	export let description = 'Try adjusting your search or filters';
	export let icon; // Default icon, can be overridden
	export let variant: 'default' | 'glass' | 'minimal' = 'glass';
</script>

<div
	class={`
      flex flex-col items-center justify-center rounded-xl p-8
      ${
				variant === 'glass'
					? 'bg-gradient-to-br from-white/60 to-white/30 backdrop-blur-lg'
					: variant === 'minimal'
						? 'bg-white'
						: 'bg-gradient-to-br from-gray-50 to-white'
			}
    `}
>
	<!-- Animated Icon Container -->
	<div class="relative mb-6">
		<!-- Background Blur Effect -->
		<div class="absolute inset-0 animate-pulse rounded-full bg-blue-100/30 blur-xl" />

		<!-- Icon Circle -->
		<div
			class="
        animate-float
        relative flex
        h-20 w-20 items-center
        justify-center
        rounded-full
        bg-gradient-to-br from-blue-50
        to-blue-100/50
      "
		>
			{#if typeof icon === 'string'}
				<span class="animate-bounce-gentle text-3xl">{icon}</span>
			{:else}
				<svelte:component this={icon} class="h-8 w-8 text-blue-500/80" />
			{/if}
		</div>

		<!-- Decorative Elements -->
		<div class="animate-float-delayed absolute -top-1 -right-1 h-3 w-3 rounded-full bg-blue-200" />
		<div class="animate-float absolute -bottom-2 -left-1 h-2 w-2 rounded-full bg-blue-300" />
	</div>

	<!-- Text Content -->
	<div class="space-y-2 text-center">
		<h3
			class="
        bg-gradient-to-r from-gray-800
        to-gray-600 bg-clip-text text-lg
        font-semibold text-transparent
      "
		>
			{message}
		</h3>
		<p class="text-sm text-gray-500">
			{description}
		</p>
	</div>
</div>

<style>
	@keyframes float {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-5px);
		}
	}

	@keyframes float-delayed {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-3px);
		}
	}

	@keyframes bounce-gentle {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-3px);
		}
	}

	:global(.animate-float) {
		animation: float 3s ease-in-out infinite;
	}

	:global(.animate-float-delayed) {
		animation: float-delayed 3s ease-in-out infinite;
		animation-delay: 0.5s;
	}

	:global(.animate-bounce-gentle) {
		animation: bounce-gentle 2s ease-in-out infinite;
	}
</style>
