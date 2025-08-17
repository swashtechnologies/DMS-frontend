<!-- DashboardHeader.svelte -->
<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import { ChevronRight } from 'lucide-svelte';
	import SearchBar from './SearchBar.svelte';
	import HeaderDropdown from './HeaderDropdown.svelte';
	import { Bell } from 'lucide-svelte';
	import createAssetUrl from '$lib/createAssetUrl';

	import type { Section, SubsectionItem } from './DashboardTypes';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';

	export let selectedSection: string;
	export let selectedSubsection: string | null;
	export let selectedItem: SubsectionItem | null;
	export let sections: Section[];

	const dispatch = createEventDispatcher();

	const tenantName = localStorage.getItem('tenantName');
	const tenantLogo = localStorage.getItem('tenantLogo');

	const APP_NAME =
		tenantName !== '' && tenantName !== null && tenantName !== undefined
			? tenantName
			: 'OrionNexus';
	const APP_LOGO =
		tenantLogo !== '' && tenantLogo !== null && tenantLogo !== undefined
			? createAssetUrl(tenantLogo)
			: null;

	function handleSearchSelect(event: CustomEvent) {
		dispatch('select', event.detail);
	}
</script>

<header class="border-b border-gray-100 bg-white px-6 py-2" role="banner">
	<div class="flex items-center justify-between">
		<div class="flex items-center space-x-4">
			<!-- Logo/Avatar -->
			<div class="inline-flex items-center space-x-3 rounded-full bg-white p-2 shadow-md">
				<div
					class="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-blue-600"
				>
					{#if APP_LOGO && $userStore.role !== 'ADMIN'}
						<img src={APP_LOGO} alt="Tenant Logo" class="h-full w-full object-cover" />
					{:else}
						<span class="text-2xl font-bold text-white">ON</span>
					{/if}
				</div>
				{#if $userStore.role !== 'ADMIN'}
					<span class="text-lg font-bold text-gray-800">{APP_NAME}</span>
				{/if}
			</div>

			<!-- Title and Breadcrumbs -->
			<div class="flex flex-col space-y-0.5">
				<h1 class="text-lg font-semibold text-gray-900">
					{#if selectedItem}
						{selectedItem.label} -
					{:else}
						{sections.find((s) => s.id === selectedSection)?.label}{/if}
				</h1>

				{#if selectedItem}
					<nav aria-label="Breadcrumb" class="flex items-center space-x-2 text-xs text-gray-500">
						<a
							href={sections.find((s) => s.id === selectedSection)?.path || '/'}
							class="cursor-pointer transition-colors hover:text-gray-700"
						>
							{sections.find((s) => s.id === selectedSection)?.label}
						</a>

						{#if selectedSubsection}
							<ChevronRight class="h-3 w-3 text-gray-400" aria-hidden="true" />
							<a
								href={sections
									.find((s) => s.id === selectedSection)
									?.subsections.find((sub) => sub.label === selectedSubsection)?.path || '/'}
								class="cursor-pointer transition-colors hover:text-gray-700"
							>
								{selectedSubsection}
							</a>
						{/if}

						{#if selectedItem}
							<ChevronRight class="h-3 w-3 text-gray-400" aria-hidden="true" />
							<span class="font-medium text-blue-600">{selectedItem.label}</span>
						{/if}
					</nav>
				{/if}
			</div>
		</div>

		<!-- Action Buttons -->
		<div class="flex items-center space-x-2">
			<SearchBar {sections} on:select={handleSearchSelect} />

			<button
				class="relative rounded-lg p-1.5 transition-colors hover:bg-gray-50"
				aria-label="Notifications"
			>
				<Bell class="h-5 w-5 text-gray-500" />
				<span
					class="absolute top-1 right-1 h-1.5 w-1.5 rounded-full border border-white bg-red-500"
					aria-label="New notifications"
				></span>
			</button>

			<div class="mx-2 h-5 w-px bg-gray-100" role="separator"></div>

			<HeaderDropdown on:logout />
		</div>
	</div>
</header>
