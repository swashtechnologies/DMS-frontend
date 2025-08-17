<script>
	import Dashboard from '$lib/components/Dashboard/Dashboard.svelte';
	import nsmNavigationSections from './nsmNavigationSections';
	import nsmRoutes from './nsm.component.routes';
</script>

<Dashboard navigationSections={nsmNavigationSections} routesComponentMappings={nsmRoutes} />
