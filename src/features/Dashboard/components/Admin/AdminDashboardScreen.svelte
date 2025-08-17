<script>
	import Dashboard from '$lib/components/Dashboard/Dashboard.svelte';
	import DashboardScreen from '$lib/components/Dashboard/DashboardScreen.svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
</script>
<DashboardScreen user={$userStore}/>
