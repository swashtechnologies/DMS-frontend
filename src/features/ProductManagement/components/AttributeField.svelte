<script>
	import { createEventDispatcher } from 'svelte';
	import { onMount } from 'svelte';

	// Props
	export let attribute = { name: '', value: '', unit: 'None' };
	export let units = [
		{ id: 'kg', name: 'Kilograms (kg)' },
		{ id: 'g', name: 'Grams (g)' },
		{ id: 'l', name: 'Liters (l)' },
		{ id: 'ml', name: 'Milliliters (ml)' },
		{ id: 'cm', name: 'Centimeters (cm)' },
		{ id: 'mm', name: 'Millimeters (mm)' },
		{ id: 'pcs', name: 'Pieces (pcs)' },
		{ id: 'None', name: 'No Unit' }
	];
	export let index;
	export let removable = true;

	let isNameFocused = false;
	let isValueFocused = false;
	let isUnitFocused = false;
	let isUnitOpen = false;

	const dispatch = createEventDispatcher();

	// Ensure the unit is always valid
	onMount(() => {
		if (!attribute.unit || !units.some((u) => u.id === attribute.unit)) {
			attribute.unit = 'None';
			dispatchUpdate();
		}
	});

	function updateName(e) {
		attribute.name = e.target.value;
		dispatchUpdate();
	}

	function updateValue(e) {
		attribute.value = e.target.value;
		dispatchUpdate();
	}

	function updateUnit(unitId) {
		attribute.unit = unitId;
		isUnitOpen = false;
		dispatchUpdate();
	}

	function removeAttribute() {
		dispatch('remove', { index });
	}

	function dispatchUpdate() {
		dispatch('update', {
			index,
			attribute: { ...attribute } // Clone to ensure reactivity
		});
	}

	function getSelectedUnitName() {
		const unit = units.find((u) => u.id === attribute.unit);
		return unit ? unit.name : 'No Unit';
	}

	function toggleUnitDropdown() {
		isUnitOpen = !isUnitOpen;
	}

	function closeUnitDropdown() {
		isUnitOpen = false;
	}
</script>

<div
	class="mb-4 rounded-lg border bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow"
	class:ring-2={isNameFocused || isValueFocused || isUnitFocused}
	class:ring-blue-100={isNameFocused || isValueFocused || isUnitFocused}
>
	<div
		class="grid grid-cols-[1fr_auto] gap-4 sm:grid-cols-[1fr_1fr_auto] md:grid-cols-[2fr_1fr_1fr_auto]"
	>
		<!-- Attribute Name Input -->
		<div class="col-span-full sm:col-auto">
			<label for={`attribute_name_${index}`} class="mb-1 block text-sm font-medium text-slate-700">
				Attribute Name
			</label>
			<input
				type="text"
				id={`attribute_name_${index}`}
				placeholder="Enter attribute name"
				value={attribute.name}
				on:input={updateName}
				on:focus={() => (isNameFocused = true)}
				on:blur={() => (isNameFocused = false)}
				class="w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				class:border-slate-300={!isNameFocused}
				class:border-blue-500={isNameFocused}
			/>
		</div>

		<!-- Value Input -->
		<div>
			<label for={`attribute_value_${index}`} class="mb-1 block text-sm font-medium text-slate-700">
				Value
			</label>
			<input
				type="text"
				id={`attribute_value_${index}`}
				placeholder="Enter value"
				value={attribute.value}
				on:input={updateValue}
				on:focus={() => (isValueFocused = true)}
				on:blur={() => (isValueFocused = false)}
				class="w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				class:border-slate-300={!isValueFocused}
				class:border-blue-500={isValueFocused}
			/>
		</div>

		<!-- Unit Dropdown -->
		<div class="relative">
			<label for={`attribute_unit_${index}`} class="mb-1 block text-sm font-medium text-slate-700">
				Unit
			</label>
			<button
				type="button"
				id={`attribute_unit_${index}`}
				on:click={toggleUnitDropdown}
				on:focus={() => (isUnitFocused = true)}
				on:blur={(e) => {
					// Don't blur if clicking on a dropdown item
					if (!e.relatedTarget || !e.relatedTarget.classList.contains('unit-item')) {
						isUnitFocused = false;
						closeUnitDropdown();
					}
				}}
				class="flex w-full items-center justify-between rounded-md border bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				class:border-slate-300={!isUnitFocused}
				class:border-blue-500={isUnitFocused}
			>
				<span>{getSelectedUnitName()}</span>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 20 20"
					fill="currentColor"
					class="h-5 w-5 text-slate-400"
				>
					<path
						fill-rule="evenodd"
						d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
						clip-rule="evenodd"
					/>
				</svg>
			</button>

			<!-- Unit Dropdown Menu -->
			{#if isUnitOpen}
				<div
					class="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-slate-200 bg-white shadow-lg"
				>
					<ul class="py-1">
						{#each units as unit}
							<li>
								<button
									type="button"
									class="unit-item w-full px-4 py-2 text-left text-sm transition-colors hover:bg-slate-100 focus:bg-slate-100 focus:outline-none"
									class:bg-blue-50={unit.id === attribute.unit}
									class:text-blue-700={unit.id === attribute.unit}
									on:click={() => updateUnit(unit.id)}
									tabindex="0"
								>
									{unit.name}
								</button>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>

		<!-- Remove Button -->
		{#if removable}
			<div class="xs:mt-6 mt-0 flex items-end justify-end sm:mt-0 sm:items-end">
				<button
					type="button"
					class="inline-flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-slate-500 transition-colors duration-200 hover:bg-red-50 hover:text-red-500 focus:ring-2 focus:ring-red-300 focus:outline-none"
					on:click={removeAttribute}
					aria-label="Remove attribute"
					title="Remove attribute"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="16"
						height="16"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<line x1="18" y1="6" x2="6" y2="18"></line>
						<line x1="6" y1="6" x2="18" y2="18"></line>
					</svg>
				</button>
			</div>
		{/if}
	</div>
</div>
