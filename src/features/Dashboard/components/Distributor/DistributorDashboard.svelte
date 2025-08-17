<script>
	import Dashboard from '$lib/components/Dashboard/Dashboard.svelte';
	import distNavigationSections from './distNavigationSections';
	import distRoutes from './dist.component.routes';
</script>

<Dashboard navigationSections={distNavigationSections} routesComponentMappings={distRoutes} />
