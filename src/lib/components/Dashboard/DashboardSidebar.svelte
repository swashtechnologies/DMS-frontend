<!-- DashboardSidebar.svelte -->
<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import SidebarItem from './SidebarItem.svelte';
	import { UserCircleIcon, LogOut } from 'lucide-svelte';
	import type { Section } from './DashboardTypes';

	export let sections: Section[];
	export let selectedSection: string;

	const dispatch = createEventDispatcher();

	function handleSectionClick(section: Section) {
		dispatch('sectionClick', section);
	}

	function handleLogout() {
		dispatch('logout');
	}
</script>

<div
	class="flex h-full w-20 flex-col items-center space-y-6 bg-gradient-to-b from-white to-gray-50 py-6 shadow-lg"
>
	<div class="flex-1 space-y-4">
		{#each sections as section (section.id)}
			<SidebarItem
				icon={section.icon}
				label={section.label}
				isSelected={selectedSection === section.id}
				on:click={() => handleSectionClick(section)}
			/>
		{/each}
	</div>

	<div class="space-y-4 pb-6">
		<SidebarItem icon={UserCircleIcon} label="Profile" />
		<div class="h-px w-8 bg-gray-200" role="separator"></div>
		<SidebarItem icon={LogOut} label="Logout" on:click={handleLogout} />
	</div>
</div>
