<!-- Dashboard.svelte -->
<script lang="ts">
	import { fade } from 'svelte/transition';
	import { createEventDispatcher } from 'svelte';

	// Import types
	import type { Section, Subsection, SubsectionItem } from './DashboardTypes';

	import DashboardSidebar from './DashboardSidebar.svelte';
	import ExtendedSidebar from './ExtendedSidebar.svelte';
	import DashboardHeader from './DashboardHeader.svelte';
	import { goto } from '$app/navigation';

	const dispatch = createEventDispatcher();

	// State management
	let selectedSection: string = 'dashboard';
	let selectedSubsection: string | null = null;
	let selectedItem: SubsectionItem | null = null;
	let isExtended = false;
	let expandedSubsections = new Set<string>();
	export let routesComponentMappings: { [key: string]: any } = [];
	export let navigationSections: Section[] = [];

	// Event handlers
	function handleSearchSelect(event: CustomEvent) {
		const result = event.detail;
		const section = navigationSections.find((s) => s.label === result.section);

		if (section) {
			selectedSection = section.id;
			selectedSubsection = result.subsection;
			selectedItem = result.type === 'item' ? result.item : null;
			isExtended = true;

			if (result.subsection) {
				expandedSubsections = new Set([result.subsection]);
			}
		}
	}

	function handleSectionClick(event: CustomEvent<Section>) {
		const section = event.detail;

		if (section.type === 'single') {
			// For single-type sections (like Dashboard)
			selectedSection = section.id;
			selectedSubsection = null;
			selectedItem = null;
			isExtended = false;
			expandedSubsections = new Set();
		} else {
			// For sections with subsections
			if (selectedSection === section.id) {
				// Toggle extended state if clicking the same section
				isExtended = !isExtended;
				if (!isExtended) {
					// Clear selections when collapsing
					selectedSubsection = null;
					selectedItem = null;
					expandedSubsections = new Set();
				}
			} else {
				// Switching to a new section
				selectedSection = section.id;
				selectedSubsection = null;
				selectedItem = null;
				isExtended = true;
				expandedSubsections = new Set();
			}
		}
	}

	function toggleSubsection(subsectionLabel: string) {
		const newExpandedSubsections = new Set(expandedSubsections);
		if (newExpandedSubsections.has(subsectionLabel)) {
			newExpandedSubsections.delete(subsectionLabel);
			if (selectedSubsection === subsectionLabel) {
				selectedSubsection = null;
				selectedItem = null;
			}
		} else {
			newExpandedSubsections.add(subsectionLabel);
		}
		expandedSubsections = newExpandedSubsections;
	}

	function handleSubsectionItemSelect(event: CustomEvent) {
		const { section, item } = event.detail;

		// Update the state
		selectedSubsection = section;
		selectedItem = item;
		expandedSubsections = new Set([section]);
	}

	async function handleLogout() {
		try {
			localStorage.removeItem('token');
			goto('/auth/login');
		} catch (error) {
			console.error('Logout failed:', error);
		}
	}
</script>

<div class="flex h-screen flex-col bg-gray-100">
	<!-- Header -->
	<DashboardHeader
		{selectedSection}
		{selectedSubsection}
		{selectedItem}
		sections={navigationSections}
		on:select={handleSearchSelect}
		on:logout={handleLogout}
	/>

	<!-- Content Container -->
	<div class="flex flex-1 overflow-hidden">
		<!-- Sidebar -->
		<nav class="flex h-full" role="navigation">
			<DashboardSidebar
				sections={navigationSections}
				{selectedSection}
				on:sectionClick={handleSectionClick}
				on:logout={handleLogout}
			/>

			{#if isExtended && selectedSection && navigationSections.find((s) => s.id === selectedSection)?.type !== 'single'}
				<ExtendedSidebar
					sections={navigationSections}
					{selectedSection}
					{selectedItem}
					{expandedSubsections}
					on:collapse={() => (isExtended = false)}
					on:toggleSubsection={(e) => toggleSubsection(e.detail)}
					on:itemSelect={handleSubsectionItemSelect}
				/>
			{/if}
		</nav>

		<!-- Main Content Area -->
		<main class="flex-1 overflow-y-auto bg-gray-50 p-8" role="main">
			<div class="mx-auto max-w-screen-2xl">
				<div class="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
					{#if selectedItem}
						<svelte:component this={routesComponentMappings[selectedItem.path]} />
					{:else}
						<svelte:component this={routesComponentMappings['/']} />
					{/if}
				</div>
			</div>
		</main>
	</div>
</div>

<style>
	:global(body) {
		margin: 0;
		padding: 0;
	}

	/* Smooth transitions for accordion */
	:global(.accordion-transition) {
		transition: all 0.3s ease-in-out;
	}

	/* Smooth rotation for chevron */
	:global(.chevron-transition) {
		transition: transform 0.3s ease-in-out;
	}

	/* Custom scrollbar styles */
	.overflow-y-auto {
		scrollbar-width: thin;
		scrollbar-color: #cbd5e0 #f1f5f9;
	}

	.overflow-y-auto::-webkit-scrollbar {
		width: 8px;
	}

	.overflow-y-auto::-webkit-scrollbar-track {
		background: #f1f5f9;
	}

	.overflow-y-auto::-webkit-scrollbar-thumb {
		background-color: #cbd5e0;
		border-radius: 4px;
		border: 2px solid #f1f5f9;
	}

	.overflow-y-auto::-webkit-scrollbar-thumb:hover {
		background-color: #a0aec0;
	}
</style>
