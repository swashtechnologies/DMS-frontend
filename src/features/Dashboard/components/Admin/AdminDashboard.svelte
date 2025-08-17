<script>
	import Dashboard from '$lib/components/Dashboard/Dashboard.svelte';
	import { navigationSections } from './sidebarNavigationSections';
	import superadminRoutes from './admin.component.routes';
</script>

<Dashboard {navigationSections} routesComponentMappings={superadminRoutes} />
