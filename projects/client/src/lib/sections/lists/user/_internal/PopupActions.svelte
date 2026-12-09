<script lang="ts">
  import { useUser } from "$lib/features/auth/stores/useUser";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { ListItem } from "$lib/requests/models/ListItem";
  import type { MediaListSummary } from "$lib/requests/models/MediaListSummary";

  import ListAction from "$lib/sections/components/lists-drawer/ListAction.svelte";
  import { manageListsDrawerStore } from "$lib/sections/components/lists-drawer/manageListsDrawerStore";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import CoreMenuActions from "$lib/sections/media-actions/share/CoreMenuActions.svelte";
  import ShareAction from "$lib/sections/media-actions/share/ShareAction.svelte";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import { episodeNumberLabel } from "$lib/utils/intl/episodeNumberLabel";
  import { seasonLabel } from "$lib/utils/intl/seasonLabel";
  import RemoveFromListAction from "./RemoveFromListAction.svelte";

  const { list, listedItem }: { list: MediaListSummary; listedItem: ListItem } =
    $props();
  const { user } = useUser();

  const isMyList = $derived(list.user?.slug === $user.slug);

  const target = $derived.by(() => {
    if (listedItem.type === "movie" || listedItem.type === "show") {
      return {
        type: listedItem.type,
        media: listedItem.entry,
        title: listedItem.entry.title,
      };
    }

    if (listedItem.type === "season") {
      const season = listedItem.entry.season;
      return {
        type: listedItem.type,
        media: season,
        show: listedItem.entry.show,
        title: `${listedItem.entry.show.title} ${seasonLabel(season.number)}`,
      };
    }

    if (listedItem.type === "episode") {
      const episode = listedItem.entry.episode;
      return {
        type: listedItem.type,
        media: episode,
        show: listedItem.entry.show,
        title: `${listedItem.entry.show.title} ${episodeNumberLabel({
          seasonNumber: episode.season,
          episodeNumber: episode.number,
        })}`,
      };
    }
  });
</script>

<RenderFor audience="authenticated">
  {#if target && listedItem.type === "episode"}
    <MarkAsWatchedAction
      style="dropdown-item"
      type="episode"
      title={target.title}
      media={listedItem.entry.episode}
      show={listedItem.entry.show}
    />
  {/if}

  {#if listedItem.type === "movie" || listedItem.type === "show"}
    <MarkAsWatchedAction
      style="dropdown-item"
      title={listedItem.entry.title}
      type={listedItem.entry.type}
      media={listedItem.entry}
    />
    <WatchlistAction
      style="dropdown-item"
      title={listedItem.entry.title}
      type={listedItem.entry.type}
      media={listedItem.entry}
    />
    <CoreMenuActions
      title={listedItem.entry.title}
      source="list-item-menu"
      listTarget={{ type: listedItem.entry.type, media: listedItem.entry }}
      shareTarget={{ type: listedItem.entry.type, slug: listedItem.entry.slug }}
    />
  {/if}

  {#if target && (listedItem.type === "season" || listedItem.type === "episode")}
    <ListAction
      style="dropdown-item"
      {target}
      title={target.title}
      onClick={() =>
        manageListsDrawerStore.open({ target, title: target.title })}
    />
  {/if}

  {#if target && listedItem.type === "episode"}
    <ShareAction
      title={target.title}
      source="list-item-menu"
      target={{
        type: "episode",
        showSlug: listedItem.entry.show.slug,
        season: listedItem.entry.episode.season,
        episode: listedItem.entry.episode.number,
      }}
    />
  {/if}

  {#if target && listedItem.type === "season"}
    <ShareAction
      title={target.title}
      source="list-item-menu"
      target={{
        type: "season",
        showSlug: listedItem.entry.show.slug,
        season: listedItem.entry.season.number,
      }}
    />
  {/if}

  {#if isMyList && target}
    <RemoveFromListAction {list} {target} />
  {/if}
</RenderFor>
