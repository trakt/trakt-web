<script lang="ts">
  import { useUser } from "$lib/features/auth/stores/useUser";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { ListItem } from "$lib/requests/models/ListItem";
  import type { MediaListSummary } from "$lib/requests/models/MediaListSummary";

  import ListAction from "$lib/sections/components/lists-drawer/ListAction.svelte";
  import { manageListsDrawerStore } from "$lib/sections/components/lists-drawer/manageListsDrawerStore";
  import ListItemNoteAction from "$lib/sections/lists/components/list-item-note/ListItemNoteAction.svelte";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import RemoveFromListAction from "./RemoveFromListAction.svelte";
  import { toListedItemTitle } from "./toListedItemTitle";
  import { toListItemNoteTarget } from "./toListItemNoteTarget";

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
        title: toListedItemTitle(listedItem),
      };
    }

    if (listedItem.type === "episode") {
      const episode = listedItem.entry.episode;
      return {
        type: listedItem.type,
        media: episode,
        show: listedItem.entry.show,
        title: toListedItemTitle(listedItem),
      };
    }
  });

  const noteTarget = $derived(
    target
      ? toListItemNoteTarget({
          list,
          listedItem,
          title: target.title,
          canEdit: isMyList,
        })
      : null,
  );
</script>

<RenderFor audience="authenticated">
  {#if noteTarget}
    <ListItemNoteAction target={noteTarget} />
  {/if}

  {#if isMyList && target}
    <RemoveFromListAction {list} {target} />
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
    <MarkAsWatchedAction
      style="dropdown-item"
      type="episode"
      title={target.title}
      media={listedItem.entry.episode}
      show={listedItem.entry.show}
    />
  {/if}

  {#if listedItem.type === "movie" || listedItem.type === "show"}
    <WatchlistAction
      style="dropdown-item"
      title={listedItem.entry.title}
      type={listedItem.entry.type}
      media={listedItem.entry}
    />
    <MarkAsWatchedAction
      style="dropdown-item"
      title={listedItem.entry.title}
      type={listedItem.entry.type}
      media={listedItem.entry}
    />
  {/if}
</RenderFor>
