<script lang="ts">
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import GetVIPLink from "$lib/sections/navbar/components/GetVIPLink.svelte";
  import { toHumanShortDate } from "$lib/utils/formatting/date/toHumanShortDate.ts";
  import { useFreeSync } from "./useFreeSync.ts";

  const { state: freeSyncState, syncedService } = useFreeSync();

  const syncedOn = $derived(
    $syncedService?.lastSyncedAt
      ? toHumanShortDate($syncedService.lastSyncedAt, languageTag())
      : undefined,
  );
</script>

{#if $freeSyncState === "unused" || $freeSyncState === "used"}
  <div class="trakt-free-sync-note" data-state={$freeSyncState}>
    <div class="free-sync-copy">
      {#if $freeSyncState === "used"}
        <p>
          {m.text_free_sync_used({ service: $syncedService?.name ?? "" })}
        </p>
        {#if syncedOn}
          <p class="secondary">
            {m.text_free_sync_synced_on({ date: syncedOn })}
          </p>
        {/if}
      {:else}
        <p>{m.text_free_sync_unused()}</p>
      {/if}
    </div>

    <GetVIPLink source="streaming-free-sync" />
  </div>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-free-sync-note {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-l);

    padding: var(--gap-m) var(--gap-l);
    box-sizing: border-box;

    border-radius: var(--border-radius-l);
    background: var(--color-card-background);
    box-shadow: var(--shadow-base);

    @include for-tablet-sm-and-below {
      flex-direction: column;
      align-items: flex-start;
      gap: var(--gap-m);
    }
  }

  .free-sync-copy {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);

    min-width: 0;
  }
</style>
