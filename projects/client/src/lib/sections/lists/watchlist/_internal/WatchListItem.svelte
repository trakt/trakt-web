<script lang="ts">
  import type { ListItemNoteTarget } from "$lib/features/notes/models/ListItemNoteTarget";
  import DefaultMediaItem from "../../components/DefaultMediaItem.svelte";
  import DefaultMediaPopupActions from "../../components/DefaultMediaPopupActions.svelte";
  import ListItemNoteAction from "../../components/list-item-note/ListItemNoteAction.svelte";
  import ListItemNoteButton from "../../components/list-item-note/ListItemNoteButton.svelte";
  import ListItemNoteText from "../../components/list-item-note/ListItemNoteText.svelte";
  import StartWatchingItem from "./StartWatchingItem.svelte";
  import type { WatchListItemProps } from "./WatchListItemProps";

  const {
    intent = "default",
    style = "cover",
    type,
    media,
    mode,
    sortTag,
    listedItem,
  }: WatchListItemProps = $props();

  const note = $derived(listedItem?.notes?.trim());

  const noteTarget: ListItemNoteTarget | null = $derived(
    listedItem
      ? {
          list: { type: "watchlist" as const },
          itemId: listedItem.id,
          title: media.title,
          notes: listedItem.notes,
          canEdit: true,
        }
      : null,
  );
</script>

{#snippet popupActions()}
  <DefaultMediaPopupActions {media} />
  {#if noteTarget}
    <ListItemNoteAction target={noteTarget} />
  {/if}
{/snippet}

{#snippet hoverNote()}
  <ListItemNoteText notes={note ?? ""} />
{/snippet}

{#snippet noteButton()}
  {#if noteTarget}
    <ListItemNoteButton target={noteTarget} />
  {/if}
{/snippet}

{#if intent === "start"}
  <StartWatchingItem entry={media} {style} {sortTag} />
{:else}
  <DefaultMediaItem
    mode={mode === "media" ? "mixed" : "standalone"}
    {type}
    {media}
    {style}
    {sortTag}
    source="watchlist"
    topAction={note ? noteButton : undefined}
    hoverNote={note ? hoverNote : undefined}
    popupActions={noteTarget ? popupActions : undefined}
  />
{/if}
