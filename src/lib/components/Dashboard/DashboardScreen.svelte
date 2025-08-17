<script>
	import { onMount } from 'svelte';
	import { fade, fly } from 'svelte/transition';
	import Greetings from './Greetings.svelte';
	import { writable } from 'svelte/store';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import HierarchyDriller from './HierarchyDriller.svelte';
	import TargetAchievement from './TargetAchievement.svelte';
	import SalesChartContainer from './SalesChartContainer.svelte';
	import MTDOrderStatistics from './MTDOrderStatistics.svelte';
	import SubordinatesSection from './SubordinatesSection.svelte';
	import CallageStatistics from './CallageStatistics.svelte';
	import SalesTeamStatistics from './SalesTeamStatistics.svelte';
	import { Target } from 'lucide-svelte';

	const shouldDisplayHierarchyDriller = writable(false);
</script>

{#if $shouldDisplayHierarchyDriller}
	<HierarchyDriller
		user={$userStore}
		onClose={() => ($shouldDisplayHierarchyDriller = false)}
	/>
{:else}
	<div class="min-h-screen space-y-8 bg-gradient-to-br from-gray-50 to-blue-50 p-6">
		<Greetings user={$userStore} />
		<TargetAchievement user={$userStore} />
		<SalesTeamStatistics user={$userStore} />
		<MTDOrderStatistics user={$userStore} />
		<CallageStatistics user={$userStore} />
		<SalesChartContainer user={$userStore} />
		<SubordinatesSection
			on:itemSelected={() => ($shouldDisplayHierarchyDriller = true)}
			user={$userStore}
		/>
	</div>
{/if}

<style>
	:global(body) {
		background-color: #f9fafb;
	}
	@keyframes fade-in-down {
		from {
			opacity: 0;
			transform: translateY(-20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes fade-in-up {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes pulse-slow {
		0%,
		100% {
			transform: scale(1);
		}
		50% {
			transform: scale(1.1);
		}
	}

	.animate-fade-in-down {
		animation: fade-in-down 0.8s ease-out;
	}

	.animate-fade-in-up {
		animation: fade-in-up 0.8s ease-out;
	}

	.animate-pulse-slow {
		animation: pulse-slow 4s infinite;
	}
</style>
