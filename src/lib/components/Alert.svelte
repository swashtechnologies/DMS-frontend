<!-- Alert.svelte -->
<script lang="ts">
	export let type: 'success' | 'error' | 'warning' | 'info' = 'info';
	export let dismissible = false;
	export let show = true;

	const types = {
		success: 'bg-green-50 text-green-800 border-green-200',
		error: 'bg-red-50 text-red-800 border-red-200',
		warning: 'bg-yellow-50 text-yellow-800 border-yellow-200',
		info: 'bg-blue-50 text-blue-800 border-blue-200'
	};

	const icons = {
		success: 'check_circle',
		error: 'error',
		warning: 'warning',
		info: 'info'
	};
</script>

{#if show}
	<div class="mb-4 rounded-lg border p-4 {types[type]}">
		<div class="flex items-center">
			<span class="material-icons mr-2 text-xl">{icons[type]}</span>
			<div class="flex-1"><slot /></div>
			{#if dismissible}
				<button class="ml-4 hover:opacity-75" on:click={() => (show = false)}>
					<span class="material-icons">close</span>
				</button>
			{/if}
		</div>
	</div>
{/if}
