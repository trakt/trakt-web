<script lang="ts">
  import HoverStripEdge from "$lib/sections/lists/components/HoverStripEdge.svelte";
  import type { ReleasesCalendarEntry } from "$lib/requests/queries/calendars/releasesCalendarQuery";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { ListTarget } from "$lib/models/ListTarget";
  import { manageListsDrawerStore } from "$lib/sections/components/lists-drawer/manageListsDrawerStore";
  import ListAction from "$lib/sections/components/lists-drawer/ListAction.svelte";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import { useIsWatched } from "$lib/sections/media-actions/mark-as-watched/useIsWatched.ts";
  import ShareAction from "$lib/sections/media-actions/share/ShareAction.svelte";
  import type { ShareTarget } from "$lib/sections/media-actions/share/ShareTarget";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import { episodeMetaInfo } from "$lib/utils/intl/episodeMetaInfo";
  import { hasAired } from "$lib/utils/media/hasAired";
  import CalendarItem from "./CalendarItem.svelte";

  type ReleasesCalendarItemProps = {
    item: ReleasesCalendarEntry;
    variant?: "default" | "summary";
  };

  const {
    item,
    variant = "default",
  }: ReleasesCalendarItemProps = $props();

  const isWatched = $derived(
    "show" in item
      ? useIsWatched({ type: "episode", media: item, show: item.show })
          .isWatched
      : undefined,
  );

  const watchlistMedia = $derived("show" in item ? item.show : item);
  const target = $derived<ListTarget>(
    "show" in item
      ? { type: "episode", media: item }
      : { type: item.type, media: item },
  );
  const listMetaInfo = $derived(
    "show" in item ? episodeMetaInfo(item, item.show.title) : item.title,
  );
  const shareTarget = $derived<ShareTarget>(
    "show" in item
      ? {
          type: "episode",
          showSlug: item.show.slug,
          season: item.season,
          episode: item.number,
        }
      : { type: item.type, slug: item.slug },
  );
</script>

{#snippet popupActions()}
  <HoverStripEdge edge="start" />
  <RenderFor audience="authenticated">
    {#if hasAired(item)}
      {#if !("show" in item)}
        <MarkAsWatchedAction
          style="dropdown-item"
          title={item.title}
          type={item.type}
          media={item}
        />
      {:else if $isWatched}
        <MarkAsWatchedAction
          style="dropdown-item"
          type="episode"
          title={item.title}
          show={item.show}
          media={item}
          mode="hybrid"
        />
      {/if}
    {/if}

    <WatchlistAction
      style="dropdown-item"
      title={watchlistMedia.title}
      type={watchlistMedia.type}
      media={watchlistMedia}
    />

    <ListAction
      style="dropdown-item"
      {target}
      title={item.title}
      onClick={() =>
        manageListsDrawerStore.open({
          target,
          title: item.title,
          metaInfo: listMetaInfo,
        })}
    />

    <ShareAction
      target={shareTarget}
      title={item.title}
      source="releases-menu"
    />
  </RenderFor>
{/snippet}

<CalendarItem
  {item}
  {variant}
  source="releases"
  {popupActions}
/>
