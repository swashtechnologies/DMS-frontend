<script>
	import FormField from './FormField.svelte';
	import { ImageIcon, Upload } from 'lucide-svelte';

	export let label = '';
	export let error = '';
	export let id = 'profile_picture';
	export let accept = 'image/*';
	export let maxSize = 2; // in MB
	export let onChange = (event) => {};

	let dragOver = false;
	let preview = null;

	function handleDrop(event) {
		dragOver = false;
		const file = event.dataTransfer.files[0];
		handleFile(file);
	}

	function handleFileUpload(event) {
		const file = event.target.files[0];
		handleFile(file);
		onChange(event);
	}

	function handleFile(file) {
		if (file && file.type.startsWith('image/')) {
			if (file.size <= maxSize * 1024 * 1024) {
				const reader = new FileReader();
				reader.onload = (e) => (preview = e.target.result);
				reader.readAsDataURL(file);
			} else {
				error = `File size must be less than ${maxSize}MB`;
			}
		}
	}
</script>

<FormField {label} {error}>
	<div
		class="relative"
		on:dragover|preventDefault={() => (dragOver = true)}
		on:dragleave|preventDefault={() => (dragOver = false)}
		on:drop|preventDefault={handleDrop}
	>
		<input type="file" {id} {accept} class="hidden" on:change={handleFileUpload} />
		<label
			for={id}
			class={`
        group relative flex h-48 w-full cursor-pointer flex-col
        items-center justify-center rounded-lg border-2 border-dashed
        transition-all duration-200
        ${dragOver ? 'border-blue-500 bg-blue-50/50' : 'border-gray-300 bg-gray-50/50'}
        hover:bg-gray-100/50
      `}
		>
			{#if preview}
				<div class="relative h-full w-full">
					<img src={preview} alt="Preview" class="h-full w-full rounded-lg object-cover" />
					<div
						class="absolute inset-0 flex items-center justify-center rounded-lg bg-black/40 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
					>
						<div class="px-4 text-center text-white">
							<Upload class="mx-auto mb-2 h-6 w-6" />
							<span class="text-sm">Click or drag to replace</span>
						</div>
					</div>
				</div>
			{:else}
				<div class="p-6 text-center">
					<div
						class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-500"
					>
						<ImageIcon class="h-6 w-6" />
					</div>
					<div class="mb-2 text-sm text-gray-600">
						<span class="font-semibold text-blue-500">Click to upload</span>
						<span> or drag and drop</span>
					</div>
					<p class="text-xs text-gray-500">PNG, JPG or GIF (max. {maxSize}MB)</p>
				</div>
			{/if}
		</label>
	</div>
</FormField>
