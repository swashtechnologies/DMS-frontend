<!-- GlassMorph.svelte -->
<script>
	/**
	 * Props for customizing the glassmorphism effect
	 * @prop {string} [blur='10px'] - Amount of backdrop blur
	 * @prop {string} [bgOpacity='0.2'] - Background opacity (0-1)
	 * @prop {string} [borderOpacity='0.1'] - Border opacity (0-1)
	 * @prop {string} [borderWidth='1px'] - Border width
	 * @prop {string} [borderRadius='12px'] - Border radius
	 * @prop {string} [shadowOpacity='0.1'] - Shadow opacity (0-1)
	 * @prop {string} [shadowBlur='20px'] - Shadow blur amount
	 * @prop {string} [shadowSpread='5px'] - Shadow spread amount
	 * @prop {string} [bgColor='255, 255, 255'] - Background RGB color values
	 * @prop {string} [borderColor='255, 255, 255'] - Border RGB color values
	 * @prop {string} [shadowColor='0, 0, 0'] - Shadow RGB color values
	 * @prop {string} [class=''] - Additional CSS classes
	 */
	export let blur = '10px';
	export let bgOpacity = '0.2';
	export let borderOpacity = '0.1';
	export let borderWidth = '1px';
	export let borderRadius = '12px';
	export let shadowOpacity = '0.1';
	export let shadowBlur = '20px';
	export let shadowSpread = '5px';
	export let bgColor = '255, 255, 255';
	export let borderColor = '255, 255, 255';
	export let shadowColor = '0, 0, 0';

	// For any additional CSS classes
	let className = '';
	export { className as class };

	// Transform to CSS variables for better performance
	$: style = `
      --glass-blur: ${blur};
      --glass-bg-opacity: ${bgOpacity};
      --glass-border-opacity: ${borderOpacity};
      --glass-border-width: ${borderWidth};
      --glass-border-radius: ${borderRadius};
      --glass-shadow-opacity: ${shadowOpacity};
      --glass-shadow-blur: ${shadowBlur};
      --glass-shadow-spread: ${shadowSpread};
      --glass-bg-color: ${bgColor};
      --glass-border-color: ${borderColor};
      --glass-shadow-color: ${shadowColor};
    `;
</script>

<div class="glassmorphism {className}" {style}>
	<slot></slot>
</div>

<style>
	.glassmorphism {
		/* Base styles */
		position: relative;
		overflow: hidden;

		/* Glass effect */
		background: rgba(var(--glass-bg-color), var(--glass-bg-opacity));
		backdrop-filter: blur(var(--glass-blur));
		-webkit-backdrop-filter: blur(var(--glass-blur));

		/* Border */
		border: var(--glass-border-width) solid
			rgba(var(--glass-border-color), var(--glass-border-opacity));
		border-radius: var(--glass-border-radius);

		/* Shadow */
		box-shadow: 0 8px var(--glass-shadow-blur) var(--glass-shadow-spread)
			rgba(var(--glass-shadow-color), var(--glass-shadow-opacity));

		/* Additional styling for better appearance */
		transition: all 0.3s ease;
	}

	/* Hover effect - subtle zoom */
	.glassmorphism:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px calc(var(--glass-shadow-blur) * 1.2) calc(var(--glass-shadow-spread) * 1.2)
			rgba(var(--glass-shadow-color), calc(var(--glass-shadow-opacity) * 1.2));
	}

	/* For better performance on webkit browsers */
	@supports (-webkit-backdrop-filter: none) {
		.glassmorphism {
			-webkit-backdrop-filter: blur(var(--glass-blur));
		}
	}
</style>
