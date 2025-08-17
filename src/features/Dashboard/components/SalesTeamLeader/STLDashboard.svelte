<script>
	import Dashboard from '$lib/components/Dashboard/Dashboard.svelte';
    import stlNavigationSections from './stlNavigationSections';
    import stlRoutes from './stl.component.routes';
	
</script>

<Dashboard navigationSections={stlNavigationSections} routesComponentMappings={stlRoutes} />
