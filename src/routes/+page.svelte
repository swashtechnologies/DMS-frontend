<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import Toaster from '$lib/components/Toaster.svelte';
	import { isAuthenticated, checkAuthenticated } from '$lib/viewmodels/ProfileViewModel';
	import DashboardRouter from '../features/Dashboard/components/DashboardRouter.svelte';
	import { clearOldCache } from '$lib/cache';

	// Check if the user is authenticated on component mount
	onMount(async () => {
		await checkAuthenticated();
		clearOldCache();
	});
</script>

{#if $isAuthenticated === true}
	<!-- Explicitly check for true -->
	<DashboardRouter />
{/if}

<Toaster position="bottom-center" />
