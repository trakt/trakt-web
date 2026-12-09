<script lang="ts">
  import type { Snippet } from "svelte";
  import { useLargeScreenCards } from "$lib/features/large-screen-cards/useLargeScreenCards.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import RateAction from "$lib/sections/media-actions/rating/RateAction.svelte";
  import RemoveFromHistoryAction from "$lib/sections/media-actions/remove-from-history/RemoveFromHistoryAction.svelte";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import type { RateNowProps } from "$lib/sections/summary/components/rating/models/RateNowProps";
  import { episodeActivityTitle } from "$lib/utils/intl/episodeActivityTitle";
  import ActivityItem from "../components/ActivityItem.svelte";
  import { resolveItemCardStyle } from "$lib/sections/lists/utils/resolveItemCardStyle.ts";
  import ActivitySummaryCard from "../components/ActivitySummaryCard.svelte";
  import type { HistoryEntry } from "../stores/models/HistoryEntry";

  type RecentlyWatchedItemProps = {
    media: HistoryEntry;
    isActionable?: boolean;
    style?: "summary" | "cover";
    activityTag?: Snippet;
    trailing?: Snippet;
    isLive?: boolean;
    subtitleFormat?: "default" | "dots";
    actionEnd?: Snippet;
    popupActionsOverride?: Snippet;
  };

  const {
    media: activity,
    style = "cover",
    isActionable = false,
    activityTag,
    trailing,
    isLive = false,
    subtitleFormat = "default",
    actionEnd,
    popupActionsOverride,
  }: RecentlyWatchedItemProps = $props();

  const isLargeScreenCards = useLargeScreenCards();
  const resolvedStyle = $derived(
    resolveItemCardStyle(style, $isLargeScreenCards),
  );

  const rateTarget = $derived<RateNowProps>(
    activity.type === "episode"
      ? {
          type: "episode",
          media: activity.episode,
          show: activity.show,
        }
      : {
          type: "movie",
          media: activity.movie,
        },
  );

  const activityType = $derived(isActionable ? "personal" : "social");

  const targetTitle = $derived.by(() => {
    if (activity.type === "episode") {
      return episodeActivityTitle(activity.episode);
    }

    return activity.movie.title;
  });
</script>

{#snippet popupActions()}
  <RenderFor audience="authenticated">
    {#if activity.type === "episode"}
      {#if !isLive}
        <RemoveFromHistoryAction
          style="dropdown-item"
          title={activity.episode.title}
          entry={activity}
        />
      {/if}
    {:else}
      <WatchlistAction
        style="dropdown-item"
        title={activity.movie.title}
        type={activity.movie.type}
        media={activity.movie}
      />
      {#if !isLive}
        <RemoveFromHistoryAction
          style="dropdown-item"
          title={activity.movie.title}
          entry={activity}
        />
      {/if}
    {/if}
  </RenderFor>
{/snippet}

{#snippet action()}
  <RenderFor audience="authenticated">
    <RateAction target={rateTarget} title={targetTitle} {style} />
  </RenderFor>
{/snippet}

{#snippet actionWithEnd()}
  <div class="recently-watched-action-row">
    {@render action()}
    {@render actionEnd?.()}
  </div>
{/snippet}

{#if resolvedStyle === "cover"}
  {@const menu = popupActionsOverride ?? popupActions}
  <ActivityItem
    activityAt={activity.watchedAt}
    {style}
    {activity}
    popupActions={isActionable ? menu : undefined}
    action={trailing ??
      (isActionable ? (actionEnd ? actionWithEnd : action) : undefined)}
    {activityTag}
    {subtitleFormat}
    source="watch-history"
    {activityType}
  />
{/if}

{#if resolvedStyle === "summary"}
  {@const menu = popupActionsOverride ?? popupActions}
  <ActivitySummaryCard
    activityAt={activity.watchedAt}
    {activity}
    popupActions={isActionable ? menu : undefined}
    badge={isActionable ? action : undefined}
    source="watch-history"
    {activityType}
  />
{/if}

<style>
  .recently-watched-action-row {
    display: flex;
    align-items: center;
    gap: var(--gap-xxs);
  }
</style>
