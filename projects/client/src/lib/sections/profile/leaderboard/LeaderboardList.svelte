<script lang="ts">
  import PaginatedList from "$lib/components/lists/PaginatedList.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useVipVeteranEnabled } from "$lib/features/vip-veteran/stores/useVipVeteranEnabled.ts";
  import type { LeaderboardEntry } from "$lib/requests/models/LeaderboardEntry.ts";
  import { DEFAULT_DRILL_SIZE } from "$lib/utils/constants.ts";
  import { useLeaderboard } from "../stores/useLeaderboard.ts";
  import { useLeaderboardViewer } from "../stores/useLeaderboardViewer.ts";
  import LeaderboardItem from "./_internal/LeaderboardItem.svelte";
  import LeaderboardPodium from "./_internal/LeaderboardPodium.svelte";
  import LeaderboardViewerCard from "./_internal/LeaderboardViewerCard.svelte";

  // `plain` drops the per-row cards for open rows like the social list's.
  const {
    slug,
    variant = "card",
  }: { slug: string; variant?: "card" | "plain" } = $props();

  const { viewer } = useLeaderboardViewer();
  const hasPodium = useVipVeteranEnabled();

  const isOnPodium = (entry: LeaderboardEntry) =>
    $hasPodium && !entry.locked && entry.rank != null && entry.rank <= 3;
</script>

<div class="trakt-leaderboard-list" data-variant={variant}>
  <PaginatedList
    type="leaderboard"
    target="parent"
    useList={() => useLeaderboard({ slug, limit: DEFAULT_DRILL_SIZE })}
  >
    {#snippet items(entries)}
      {@const podium = entries.filter(isOnPodium)}
      {@const listed = entries.filter((entry) => !isOnPodium(entry))}
      {@const firstFreeIndex = listed.findIndex(
        (entry) => entry.locked && !entry.isViewer,
      )}
      {#if podium.length > 0}
        <LeaderboardPodium entries={podium} />
      {/if}
      {#each listed as entry, index (entry.key)}
        {#if index === firstFreeIndex}
          <div class="trakt-leaderboard-divider">
            <span class="tag secondary bold">
              {m.text_leaderboard_free_section()}
            </span>
          </div>
        {/if}
        <LeaderboardItem {entry} {variant} />
      {/each}
    {/snippet}
  </PaginatedList>

  {#if $viewer}
    <div class="trakt-leaderboard-viewer-footer">
      <LeaderboardViewerCard user={$viewer.user} plays={$viewer.plays} />
    </div>
  {/if}
</div>

<style lang="scss">
  .trakt-leaderboard-list {
    position: relative;
    overflow-y: auto;
    overscroll-behavior: contain;

    :global(.trakt-paginated-list) {
      display: flex;
      flex-direction: column;
      gap: var(--gap-s);
    }

    &[data-variant="plain"] :global(.trakt-paginated-list) {
      gap: var(--gap-xxs);
    }
  }

  .trakt-leaderboard-viewer-footer {
    position: sticky;
    bottom: 0;
    z-index: var(--layer-raised);

    margin-top: var(--gap-s);
    padding-top: var(--gap-s);

    /* Occlude the list scrolling underneath the pinned card. */
    background: var(--color-drawer-background);
  }

  .trakt-leaderboard-divider {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    margin-top: var(--gap-s);

    color: var(--color-text-secondary);

    &::before,
    &::after {
      content: "";
      flex: 1;
      height: var(--ni-1);
      background: color-mix(in srgb, var(--color-border) 50%, transparent);
    }
  }
</style>
