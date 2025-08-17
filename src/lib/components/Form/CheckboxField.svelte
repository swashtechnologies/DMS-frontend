
<script lang="ts">
	export let checked = false;
	export let label = '';
	export let error = '';
</script>

<div class="mb-4">
	<label class="inline-flex cursor-pointer items-center">
		<input
			type="checkbox"
			bind:checked
			class="h-5 w-5 rounded border-2 border-gray-200 text-blue-500
               transition-all focus:ring-2 focus:ring-blue-200"
		/>
		<span class="ml-2 text-sm text-gray-700">{label}</span>
	</label>
	{#if error}
		<p class="mt-1 text-sm text-red-500">{error}</p>
	{/if}
</div>
