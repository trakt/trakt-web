<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import StreamingServiceBadge from "$lib/features/streaming-sync/StreamingServiceBadge.svelte";
  import type { StreamingConnection } from "$lib/requests/models/StreamingConnection.ts";

  const { connection }: { connection: StreamingConnection } = $props();
</script>

<div class="trakt-waiting-service-tile">
  <StreamingServiceBadge
    name={connection.name}
    source={connection.id}
    logoUrl={connection.logoUrl}
    size="small"
  />

  <div class="info">
    <span class="bold ellipsis">{connection.name}</span>
    <span class="secondary">{m.text_free_sync_waiting()}</span>
  </div>
</div>

<style lang="scss">
  .trakt-waiting-service-tile {
    display: flex;
    align-items: center;
    gap: var(--gap-m);

    box-sizing: border-box;
    padding: var(--ni-14) var(--ni-16);

    opacity: var(--de-emphasized-opacity);
  }

  .info {
    flex: 1;
    min-width: 0;

    display: flex;
    flex-direction: column;
    gap: var(--ni-2);
  }
</style>
