<script lang="ts">
  import "./layout.css";
  import { pwaInfo } from "virtual:pwa-info";
  import { useRegisterSW } from "virtual:pwa-register/svelte";

  let { children } = $props();

  const { needRefresh, updateServiceWorker } = useRegisterSW({
    onRegistered(r) {
      // console.log('SW Registered');
    },
    onRegisterError(error) {
      // console.error('SW Registration error', error);
    },
  });
</script>

<svelte:head>
  {@html pwaInfo?.webManifest.linkTag}
</svelte:head>
{@render children()}
