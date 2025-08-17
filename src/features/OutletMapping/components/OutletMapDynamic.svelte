<script>
    import { onMount } from 'svelte';
    import { browser } from '$app/environment';
    import OutletMapWrapper from './OutletMapWrapper.svelte';
  
    let OutletMapComponent = null;
  
    onMount(async () => {
      if (browser) {
        const module = await import('./OutletMapWrapper.svelte'); // adjust path if needed
        OutletMapComponent = module.default;
      }
    });
  </script>
  
  {#if OutletMapComponent}
    <svelte:component this={OutletMapComponent} />
  {:else}
    <p>Loading map...</p>
  {/if}
  