<!-- Button.svelte -->
<script lang="ts">
	import LoadingSpinner from './LoadingSpinner.svelte';

	export let variant: 'primary' | 'secondary' | 'danger' = 'primary';
	export let size: 'sm' | 'md' | 'lg' = 'md';
	export let loading = false;
	export let disabled = false;

	const variants = {
		primary: 'bg-blue-500 hover:bg-blue-600 text-white',
		secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
		danger: 'bg-red-500 hover:bg-red-600 text-white'
	};

	const sizes = {
		sm: 'px-3 py-1.5 text-sm',
		md: 'px-4 py-2',
		lg: 'px-6 py-3 text-lg'
	};
</script>

<button
	{disabled}
	class="{variants[variant]} {sizes[size]} flex w-full items-center justify-center
           rounded-lg font-medium
           transition-all focus:ring-2 focus:ring-blue-200
           focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
	on:click
>
	{#if loading}
		<LoadingSpinner size="sm" class="mr-2" />
	{/if}
	<slot />
</button>
