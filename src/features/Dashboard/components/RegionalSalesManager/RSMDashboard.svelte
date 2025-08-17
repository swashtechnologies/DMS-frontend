<script>
	import Dashboard from '$lib/components/Dashboard/Dashboard.svelte';
	import rsmNavigationSections from './rsmNavigationSections';
	import rsmRoutes from './rsm.component.routes';
</script>

<Dashboard navigationSections={rsmNavigationSections} routesComponentMappings={rsmRoutes} />
