<script lang="ts">
  import LockedStreamingServices from "./LockedStreamingServices.svelte";
  import { useFreeSync } from "./useFreeSync.ts";

  const { state: freeSyncState } = useFreeSync();
</script>

{#if $freeSyncState !== "syncing"}
  <LockedStreamingServices />
{/if}
