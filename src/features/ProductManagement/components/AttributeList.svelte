<script>
	import { createEventDispatcher } from 'svelte';
	import { onMount } from 'svelte';
	import { fly, fade } from 'svelte/transition';
	import AttributeField from './AttributeField.svelte';

	// Props
	export let attributes = [];
	export let units = [
		{ id: 'kg', name: 'Kilograms (kg)' },
		{ id: 'g', name: 'Grams (g)' },
		{ id: 'l', name: 'Liters (l)' },
		{ id: 'ml', name: 'Milliliters (ml)' },
		{ id: 'cm', name: 'Centimeters (cm)' },
		{ id: 'mm', name: 'Millimeters (mm)' },
		{ id: 'pcs', name: 'Pieces (pcs)' },
		{ id: 'ctn', name: 'Cartons (ctn)' },
		{ id: 'bag', name: 'Bags (bag)' },
		{ id: 'None', name: 'No Unit' }
	];

	const dispatch = createEventDispatcher();

	function handleAddAttribute() {
		const newAttribute = { name: '', value: '', unit: 'None' };
		attributes = [...attributes, newAttribute];
		dispatch('update', { attributes });

		// Focus on the new attribute field after render
		setTimeout(() => {
			const newIndex = attributes.length - 1;
			const newNameField = document.getElementById(`attribute_name_${newIndex}`);
			if (newNameField) newNameField.focus();
		}, 0);
	}

	function handleRemoveAttribute(event) {
		const { index } = event.detail;
		attributes = attributes.filter((_, i) => i !== index);
		dispatch('update', { attributes });
	}

	function handleUpdateAttribute(event) {
		const { index, attribute } = event.detail;
		attributes[index] = { ...attribute }; // Create a new object to ensure reactivity
		attributes = [...attributes]; // Trigger reactivity
		dispatch('update', { attributes });
	}

	// Ensure valid initial state
	onMount(() => {
		// Fix any attributes with missing unit values
		let needsUpdate = false;
		attributes = attributes.map((attr) => {
			if (!attr.unit || !units.some((u) => u.id === attr.unit)) {
				needsUpdate = true;
				return { ...attr, unit: 'None' };
			}
			return attr;
		});

		if (needsUpdate) {
			dispatch('update', { attributes });
		}
	});
</script>

<div class="my-7">
	<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
		<h3 class="m-0 text-lg font-semibold text-slate-800">Product Attributes</h3>
		<button
			type="button"
			class="focus:ring-opacity-50 flex items-center gap-2 rounded-md bg-blue-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-blue-600 hover:shadow focus:ring-2 focus:ring-blue-300 focus:outline-none"
			on:click={handleAddAttribute}
			aria-label="Add attribute"
		>
			<span class="text-base leading-none">+</span>
			<span class="hidden sm:inline">Add Attribute</span>
		</button>
	</div>

	<div class="relative">
		{#if attributes.length === 0}
			<div
				class="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500"
				in:fade={{ duration: 200 }}
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="mb-3 h-12 w-12 text-slate-400"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path
						d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"
					></path>
					<path d="M3.27 6.96L12 12.01l8.73-5.05"></path>
					<path d="M12 22.08V12"></path>
				</svg>
				<p class="mb-2">No attributes added yet</p>
				<button
					type="button"
					class="mt-2 rounded-md border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-medium text-blue-600 transition-colors duration-200 hover:bg-slate-200"
					on:click={handleAddAttribute}
				>
					Add your first attribute
				</button>
			</div>
		{:else}
			<div class="space-y-4">
				{#each attributes as attribute, i (i)}
					<div in:fly={{ y: 20, duration: 200, delay: 50 * i }} out:fade={{ duration: 150 }}>
						<AttributeField
							{attribute}
							{units}
							index={i}
							on:update={handleUpdateAttribute}
							on:remove={handleRemoveAttribute}
						/>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>
