<script>
	import Dashboard from '$lib/components/Dashboard/Dashboard.svelte';
	import asmNavigationSections from './asmNavigationSections';
	import asmRoutes from './asm.component.routes';
</script>

<Dashboard navigationSections={asmNavigationSections} routesComponentMappings={asmRoutes} />
