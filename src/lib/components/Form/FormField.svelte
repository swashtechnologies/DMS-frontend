<script>
	export let label = '';
	export let required = false;
	export let error = '';
	export let id = '';
</script>

<div class="form-group">
	<label for={id} class="mb-1 block text-sm font-medium text-gray-700">
		{label}
		{#if required}<span class="text-red-500">*</span>{/if}
	</label>
	<div class="relative">
		<slot />
	</div>
	{#if error}
		<p class="mt-1 text-sm text-red-600" role="alert">{error}</p>
	{/if}
</div>
