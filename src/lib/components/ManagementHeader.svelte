<script>
	import { fade } from 'svelte/transition';

	export const onClick = () => {};
	export let headerTitle = '';
	export let subHeaderTitle = '';
	export let buttonText = '';
</script>

<header
	class="mb-8 rounded-xl border border-white/20 bg-white/70 p-6 shadow-lg backdrop-blur-lg"
	transition:fade
>
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-3xl font-bold text-blue-600">{headerTitle}</h1>
			<p class="mt-2 text-gray-500">{subHeaderTitle}</p>
		</div>
		<button
			on:click={(event) => {
				event.preventDefault();
				console.log('button clicked');
				onClick();
			}}
			class="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
		>
			{buttonText}
		</button>
	</div>
</header>
