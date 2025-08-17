<!-- RouteCard.svelte -->
<script>
	import { Map, ChevronRight } from 'lucide-svelte';
	export let route;
	export let onPress;

	// Generate a consistent color based on route name
	function getRouteColor(name) {
		if (!name) return 'bg-gradient-to-r from-purple-500 to-indigo-600';

		// Simple hash function to generate a consistent number from a string
		const hash = name.split('').reduce((acc, char) => {
			return char.charCodeAt(0) + ((acc << 5) - acc);
		}, 0);

		// Use the hash to select from predefined gradients
		const gradients = [
			'bg-gradient-to-r from-purple-500 to-indigo-600',
			'bg-gradient-to-r from-blue-500 to-teal-400',
			'bg-gradient-to-r from-green-400 to-cyan-500',
			'bg-gradient-to-r from-yellow-400 to-orange-500',
			'bg-gradient-to-r from-pink-500 to-rose-500',
			'bg-gradient-to-r from-cyan-400 to-blue-500',
			'bg-gradient-to-r from-fuchsia-500 to-purple-600'
		];

		return gradients[Math.abs(hash) % gradients.length];
	}

	$: bgColor = getRouteColor(route.name);
	$: firstLetter = route.name && route.name.length > 0 ? route.name[0].toUpperCase() : 'R';
</script>

<div
	class="cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:scale-[1.01] hover:shadow-lg"
	on:click={() => onPress(route)}
>
	<div class="flex items-center p-4">
		<!-- Vibrant icon container -->
		<div class="flex-shrink-0">
			<div
				class="{bgColor} flex h-14 w-14 items-center justify-center rounded-lg text-white shadow-inner"
			>
				<span class="text-2xl font-bold">{firstLetter}</span>
			</div>
		</div>

		<!-- Route name with emphasis -->
		<div class="ml-4 flex-1">
			<div class="flex items-center justify-between">
				<h3 class="text-xl font-semibold tracking-tight text-gray-800">
					{route.name || 'Unnamed Route'}
				</h3>
				<div
					class="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 transition-colors hover:bg-gray-200"
				>
					<ChevronRight class="h-5 w-5 text-gray-500" />
				</div>
			</div>
		</div>
	</div>
</div>
