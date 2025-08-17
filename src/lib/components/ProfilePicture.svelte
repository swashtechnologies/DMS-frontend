<!-- ProfilePicture.svelte -->
<script lang="ts">
	export let imageUrl = '';
	export let size: 'sm' | 'md' | 'lg' = 'md';

	let fileInput: HTMLInputElement;
	let previewUrl = imageUrl;

	const sizes = {
		sm: 'h-20 w-20',
		md: 'h-32 w-32',
		lg: 'h-40 w-40'
	};

	function handleFileSelect(event: Event) {
		const file = (event.target as HTMLInputElement).files?.[0];
		if (file) {
			const reader = new FileReader();
			reader.onload = (e) => {
				previewUrl = e.target?.result as string;
			};
			reader.readAsDataURL(file);
		}
	}
</script>

<div class="inline-block">
	<div
		class="{sizes[size]} group relative cursor-pointer overflow-hidden rounded-full
             bg-gray-200 transition-all duration-200 hover:ring-2 hover:ring-blue-500"
		on:click={() => fileInput.click()}
		on:keydown={(e) => e.key === 'Enter' && fileInput.click()}
		role="button"
		tabindex="0"
	>
		{#if previewUrl}
			<img src={previewUrl} alt="Profile" class="h-full w-full object-cover" />
		{:else}
			<div class="flex h-full w-full items-center justify-center text-gray-400">
				<span class="material-icons text-3xl">person</span>
			</div>
		{/if}
		<div
			class="bg-opacity-50 absolute inset-0 flex items-center justify-center bg-black
                  opacity-0 transition-opacity group-hover:opacity-100"
		>
			<span class="material-icons text-2xl text-white">photo_camera</span>
		</div>
	</div>
	<input
		bind:this={fileInput}
		type="file"
		accept="image/*"
		on:change={handleFileSelect}
		class="hidden"
	/>
</div>
