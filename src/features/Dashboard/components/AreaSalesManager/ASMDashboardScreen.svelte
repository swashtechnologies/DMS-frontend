<script>
	import DashboardScreen from '$lib/components/Dashboard/DashboardScreen.svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
</script>

<DashboardScreen user={$userStore} />
