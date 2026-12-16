<script lang="ts">
  import HoverStripEdge from "$lib/sections/lists/components/HoverStripEdge.svelte";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import CalendarIcon from "$lib/components/icons/CalendarIcon.svelte";
  import CommentIcon from "$lib/components/icons/CommentIcon.svelte";
  import NotesIcon from "$lib/components/icons/NotesIcon.svelte";
  import ShareIcon from "$lib/components/icons/ShareIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { HistoryNote } from "$lib/requests/models/HistoryNote.ts";
  import ListAction from "$lib/sections/components/lists-drawer/ListAction.svelte";
  import { manageListsDrawerStore } from "$lib/sections/components/lists-drawer/manageListsDrawerStore.ts";
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import RemoveFromHistoryAction from "$lib/sections/media-actions/remove-from-history/RemoveFromHistoryAction.svelte";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import { episodeMetaInfo } from "$lib/utils/intl/episodeMetaInfo.ts";
  import { historyChangeDateStore } from "../notes/historyChangeDateStore.ts";
  import type { HistoryPlayMenuItemId } from "./HistoryPlayMenuItemId.ts";
  import { toHistoryCommentLink } from "./toHistoryCommentLink.ts";
  import { toHistoryPlayHeading } from "./toHistoryPlayHeading.ts";
  import { toHistoryPlayMenuGroups } from "./toHistoryPlayMenuGroups.ts";

  type HistoryPlayMenuProps = {
    entries: ReadonlyArray<HistoryEntry>;
    note: HistoryNote | Nil;
    onShare: () => void;
    onEditNote: () => void;
    isLive?: boolean;
    inlineItems?: ReadonlyArray<HistoryPlayMenuItemId>;
  };

  const {
    entries,
    note,
    onShare,
    onEditNote,
    isLive = false,
    inlineItems,
  }: HistoryPlayMenuProps = $props();

  const entry = $derived(entries.at(0));
  const heading = $derived(toHistoryPlayHeading(entries));
  const groups = $derived(
    toHistoryPlayMenuGroups({ playCount: entries.length, isLive, inlineItems }),
  );

  const targetTitle = $derived(
    entry?.type === "episode" ? entry.episode.title : heading.title,
  );
  const commentLink = $derived(entry ? toHistoryCommentLink(entry) : null);

  const listTarget = $derived.by(() => {
    if (entry?.type === "movie") {
      return { type: "movie", media: entry.movie } as const;
    }

    if (entry?.type === "episode") {
      return { type: "episode", media: entry.episode } as const;
    }

    return null;
  });

  const listMetaInfo = $derived(
    entry?.type === "episode"
      ? episodeMetaInfo(entry.episode, entry.show.title)
      : undefined,
  );

  const openChangeDate = () => {
    if (!entry) return;

    historyChangeDateStore.open(entry);
  };
</script>

{#each groups as group, index (group.join())}
  {#if index === 0}
    <HoverStripEdge edge="start" />
  {/if}

  <li class="history-play-menu-group-item" role="none">
    <ul class="history-play-menu-group" role="group">
      {#each group as id (id)}
        {#if id === "share"}
          <DropdownItem onclick={onShare}>
            {m.button_text_share()}
            {#snippet icon()}
              <ShareIcon />
            {/snippet}
          </DropdownItem>
        {/if}

        {#if id === "note"}
          <DropdownItem onclick={onEditNote}>
            {note
              ? m.button_text_history_menu_edit_note()
              : m.button_text_history_menu_add_note()}
            {#snippet icon()}
              <NotesIcon />
            {/snippet}
          </DropdownItem>
        {/if}

        {#if id === "comment" && commentLink}
          <DropdownItem href={commentLink}>
            {m.button_text_history_menu_comment()}
            {#snippet icon()}
              <CommentIcon />
            {/snippet}
          </DropdownItem>
        {/if}

        {#if id === "list" && listTarget}
          <ListAction
            style="dropdown-item"
            target={listTarget}
            title={targetTitle}
            onClick={() =>
              manageListsDrawerStore.open({
                target: listTarget,
                title: targetTitle,
                metaInfo: listMetaInfo,
              })}
          />
        {/if}

        {#if id === "watchlist"}
          {#if entry?.type === "movie"}
            <WatchlistAction
              style="dropdown-item"
              title={entry.movie.title}
              type="movie"
              media={entry.movie}
            />
          {:else if entry?.type === "episode"}
            <WatchlistAction
              style="dropdown-item"
              title={entry.show.title}
              type="show"
              media={entry.show}
            />
          {/if}
        {/if}

        {#if id === "change-date"}
          <DropdownItem
            onclick={openChangeDate}
            label={m.button_label_change_history_date({ title: targetTitle })}
          >
            {m.button_text_history_menu_change_date()}
            {#snippet icon()}
              <CalendarIcon />
            {/snippet}
          </DropdownItem>
        {/if}

        {#if id === "remove" && entry}
          <RemoveFromHistoryAction
            style="dropdown-item"
            tone="danger"
            title={targetTitle}
            {entry}
            entries={entries.length > 1 ? entries : undefined}
          />
        {/if}
      {/each}
    </ul>
  </li>

  {#if index === 0}
    <HoverStripEdge edge="end" />
  {/if}
{/each}

<style lang="scss">
  .history-play-menu-group-item {
    list-style: none;

    &:not(:last-child) {
      border-block-end: var(--ni-1) solid var(--color-option-list-separator);
    }
  }

  .history-play-menu-group {
    all: unset;

    display: grid;
    grid-template-columns: 100%;

    :global(li) {
      border-block-end: none;
    }
  }
</style>
