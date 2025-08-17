<script>
	import { onMount } from 'svelte';
	import { default as toastsStore } from '$lib/viewmodels/ToastViewModel';
	import Toast from './Toast.svelte';
	import { removeToast } from '$lib/viewmodels/ToastViewModel';
	export let position = 'top-right';

	const POSITIONS = {
		'top-right': 'top-4 right-4',
		'top-left': 'top-4 left-4',
		'bottom-right': 'bottom-4 right-4',
		'bottom-left': 'bottom-4 left-4',
		'top-center': 'top-4 left-1/2 -translate-x-1/2',
		'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2'
	};

	let toasts = [];

	// Subscribe to the toasts store
	onMount(() => {
		const unsubscribe = toastsStore.subscribe((value) => {
			toasts = value;
		});
		return unsubscribe;
	});
</script>

<div
	class="fixed z-50 flex flex-col gap-4 {POSITIONS[position]}"
	role="region"
	aria-label="Notifications"
>
	{#each toasts as toast (toast.id)}
		<Toast {...toast} onRemove={removeToast} />
	{/each}
</div>
