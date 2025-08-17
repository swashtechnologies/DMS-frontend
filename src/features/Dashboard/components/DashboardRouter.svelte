<script>
	import AdminDashboard from './Admin/AdminDashboard.svelte';
	import NSMDashboard from './NationalSalesManager/NSMDashboard.svelte';
	import RSMDashboard from './RegionalSalesManager/RSMDashboard.svelte';
	import ASMDashboard from './AreaSalesManager/ASMDashboard.svelte';
	import STLDashboard from './SalesTeamLeader/STLDashboard.svelte';
	import DistributorDashboard from './Distributor/DistributorDashboard.svelte';
	import { isAuthenticated, userStore } from '$lib/viewmodels/ProfileViewModel';
	import { writable } from 'svelte/store';
	import { onMount } from 'svelte';

	onMount(async () => {
		console.log($userStore, $isAuthenticated);
	});
</script>

{#if $userStore.role == 'ADMIN'}
	<AdminDashboard />
{:else if $userStore.role == 'NSM'}
	<NSMDashboard />
{:else if $userStore.role == 'RSM'}
	<RSMDashboard />
{:else if $userStore.role == 'ASM'}
	<ASMDashboard />
{:else if $userStore.role == 'STL'}
	<STLDashboard />
{:else if $userStore.role == 'DIST'}
	<DistributorDashboard />
{/if}
