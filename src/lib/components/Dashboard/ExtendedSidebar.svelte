<!-- ExtendedSidebar.svelte -->
<script lang="ts">
	import { slide } from 'svelte/transition';
	import { ChevronLeft } from 'lucide-svelte';
	import SubsectionAccordion from './SubsectionAccordion.svelte';
	import { createEventDispatcher } from 'svelte';

	import type { Section, SubsectionItem } from './DashboardTypes';

	export let sections: Section[];
	export let selectedSection: string;
	export let selectedItem: SubsectionItem | null;
	export let expandedSubsections: Set<string>;

	const dispatch = createEventDispatcher();

	function handleCollapseClick() {
		dispatch('collapse');
	}

	function handleToggleSubsection(subsectionLabel: string) {
		dispatch('toggleSubsection', subsectionLabel);
	}

	function handleItemSelect(event: CustomEvent) {
		dispatch('itemSelect', event.detail);
	}

	$: currentSection = sections.find((s) => s.id === selectedSection);
</script>

<div
	class="h-full w-72 overflow-y-auto bg-white shadow-lg"
	transition:slide={{ duration: 300 }}
	role="complementary"
>
	<div class="p-6">
		<div class="mb-6 flex items-center justify-between">
			<h2 class="text-xl font-semibold text-gray-800">
				{currentSection?.label}
			</h2>
			<button
				class="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
				on:click={handleCollapseClick}
				aria-label="Collapse sidebar"
			>
				<ChevronLeft class="h-5 w-5" />
			</button>
		</div>

		<div class="space-y-3">
			{#each currentSection?.subsections || [] as subsection (subsection.label)}
				<SubsectionAccordion
					{subsection}
					isExpanded={expandedSubsections.has(subsection.label)}
                    activeItem={selectedItem}
					on:toggle={() => handleToggleSubsection(subsection.label)}
					on:itemSelect={handleItemSelect}
				/>
			{/each}
		</div>
	</div>
</div>
