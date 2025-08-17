<!-- MetricBadge.svelte -->
<script>
	// Props
	export let label = '';
	export let value = '';
	export let bgColor = '#f1f5f9';
	export let textColor = null;
	export let icon = null;
	export let iconColor = '#1e293b';
	export let size = 'medium'; // small, medium, large

	// Computed properties
	$: badgeStyle = `background-color: ${bgColor};`;
	$: labelColor = textColor || (isLightColor(bgColor) ? '#1e293b' : '#ffffff');
	$: valueColor = textColor || (isLightColor(bgColor) ? '#111827' : '#ffffff');
	$: textStyle = `color: ${labelColor};`;
	$: valueStyle = `color: ${valueColor};`;

	// Helper functions
	function isLightColor(color) {
		// Extract RGB components if this is a hex color
		let r, g, b;

		if (color.startsWith('#')) {
			const hex = color.replace('#', '');
			r = parseInt(hex.substr(0, 2), 16);
			g = parseInt(hex.substr(2, 2), 16);
			b = parseInt(hex.substr(4, 2), 16);
		}
		// Extract RGB from rgb() or rgba() format
		else if (color.startsWith('rgb')) {
			const rgbValues = color.match(/\d+/g);
			if (rgbValues && rgbValues.length >= 3) {
				r = parseInt(rgbValues[0]);
				g = parseInt(rgbValues[1]);
				b = parseInt(rgbValues[2]);
			} else {
				// Default to assuming dark if we can't parse
				return false;
			}
		}
		// Default to assuming dark color for other formats
		else {
			return false;
		}

		// Calculate relative luminance
		const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
		return luminance > 0.5;
	}

	// Size classes
	$: sizeClasses = {
		small: {
			container: 'p-3',
			icon: 'h-8 w-8',
			iconSize: 16,
			labelText: 'text-xs',
			valueText: 'text-sm'
		},
		medium: {
			container: 'p-4',
			icon: 'h-10 w-10',
			iconSize: 20,
			labelText: 'text-sm',
			valueText: 'text-lg'
		},
		large: {
			container: 'p-5',
			icon: 'h-12 w-12',
			iconSize: 24,
			labelText: 'text-base',
			valueText: 'text-xl'
		}
	}[size];
</script>

<div
	class="flex items-center rounded-xl shadow-sm transition-all hover:shadow-md {sizeClasses.container}"
	style={badgeStyle}
>
	{#if icon}
		<div
			class="mr-4 flex {sizeClasses.icon} shrink-0 items-center justify-center rounded-lg bg-white/25"
		>
			<svelte:component this={icon} size={sizeClasses.iconSize} color={iconColor} />
		</div>
	{/if}

	<div class="flex flex-col">
		<div class="font-bold {sizeClasses.valueText}" style={valueStyle}>
			{value}
		</div>
		<div class="font-medium {sizeClasses.labelText}" style={`${textStyle} opacity: 0.85;`}>
			{label}
		</div>
	</div>
</div>
