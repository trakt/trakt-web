<script lang="ts">
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import ConnectionResultHandler from "./_internal/streaming-services/ConnectionResultHandler.svelte";
  import DataSyncs from "./_internal/streaming-services/DataSyncs.svelte";
  import FavoriteServices from "./_internal/streaming-services/FavoriteServices.svelte";
  import FreeSyncLockedServices from "./_internal/streaming-services/FreeSyncLockedServices.svelte";
  import FreeSyncNote from "./_internal/streaming-services/FreeSyncNote.svelte";
  import LockedStreamingServices from "./_internal/streaming-services/LockedStreamingServices.svelte";
  import StreamingConnectionStatusSnackbar from "$lib/features/streaming-sync/StreamingConnectionStatusSnackbar.svelte";
  import StreamingServices from "./_internal/streaming-services/StreamingServices.svelte";
  import StreamingSyncSection from "./_internal/streaming-services/StreamingSyncSection.svelte";
</script>

<div class="trakt-streaming-services-settings">
  <ConnectionResultHandler />
  <FavoriteServices />
  <StreamingSyncSection>
    <StreamingConnectionStatusSnackbar />
    <RenderFor audience="free">
      <FreeSyncNote />
    </RenderFor>
    <StreamingServices />
  </StreamingSyncSection>
  <RenderFor audience="vip">
    <LockedStreamingServices />
  </RenderFor>
  <RenderFor audience="free">
    <FreeSyncLockedServices />
  </RenderFor>
  <DataSyncs />
</div>

<style lang="scss">
  .trakt-streaming-services-settings {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xl);
  }
</style>
