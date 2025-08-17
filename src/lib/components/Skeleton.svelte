<script>
	// Props with default values
	export let width = '100%';
	export let height = '16px';
	export let borderRadius = '4px';
	export let animate = true;
	export let className = '';
</script>

<div
	class="skeleton {animate ? 'animate' : ''} {className}"
	style="width: {width}; height: {height}; border-radius: {borderRadius};"
></div>

<style>
	.skeleton {
		background: linear-gradient(
			90deg,
			var(--skeleton-from, #eaeaea) 0%,
			var(--skeleton-to, #f5f5f5) 50%,
			var(--skeleton-from, #eaeaea) 100%
		);
		background-size: 200% 100%;
		position: relative;
		overflow: hidden;
	}

	.animate {
		animation: shimmer 1.5s infinite;
	}

	@keyframes shimmer {
		0% {
			background-position: 200% 0;
		}
		100% {
			background-position: -200% 0;
		}
	}

	/* Add a subtle shine effect */
	.skeleton::after {
		content: '';
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		transform: translateX(-100%);
		background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
		animation: shine 1.5s infinite;
	}

	@keyframes shine {
		100% {
			transform: translateX(100%);
		}
	}

	/* Dark mode support */
	@media (prefers-color-scheme: dark) {
		.skeleton {
			--skeleton-from: #2a2a2a;
			--skeleton-to: #3a3a3a;
		}
	}
</style>
