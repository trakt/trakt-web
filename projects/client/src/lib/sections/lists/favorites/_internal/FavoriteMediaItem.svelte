<script lang="ts">
  import type { ListItemNoteTarget } from "$lib/features/notes/models/ListItemNoteTarget";
  import FavoriteAction from "$lib/sections/media-actions/favorite/FavoriteAction.svelte";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import DefaultMediaItem from "../../components/DefaultMediaItem.svelte";
  import DefaultMediaPopupActions from "../../components/DefaultMediaPopupActions.svelte";
  import ListItemNoteAction from "../../components/list-item-note/ListItemNoteAction.svelte";
  import ListItemNoteButton from "../../components/list-item-note/ListItemNoteButton.svelte";
  import ListItemNoteText from "../../components/list-item-note/ListItemNoteText.svelte";
  import type { FavoriteMediaItemProps } from "./FavoriteMediaItemProps";

  const {
    media,
    mode,
    isActionable,
    style = "cover",
    sortTag,
  }: FavoriteMediaItemProps = $props();

  const note = $derived(media.notes?.trim());

  const noteTarget: ListItemNoteTarget = $derived({
    list: { type: "favorites" as const },
    itemId: media.id,
    title: media.item.title,
    notes: media.notes,
    canEdit: isActionable,
  });
</script>

{#snippet ownerActions()}
  <FavoriteAction
    style="dropdown-item"
    title={media.item.title}
    type={media.item.type}
    id={media.item.id}
  />
  <MarkAsWatchedAction
    style="dropdown-item"
    title={media.item.title}
    type={media.item.type}
    media={media.item}
  />
  <ListItemNoteAction target={noteTarget} />
{/snippet}

{#snippet visitorActions()}
  <DefaultMediaPopupActions media={media.item} />
  <ListItemNoteAction target={noteTarget} />
{/snippet}

{#snippet hoverNote()}
  <ListItemNoteText notes={note ?? ""} />
{/snippet}

{#snippet noteButton()}
  <ListItemNoteButton target={noteTarget} />
{/snippet}

<DefaultMediaItem
  {style}
  type={media.item.type}
  media={media.item}
  source="favorites"
  mode={mode === "media" ? "mixed" : "standalone"}
  popupActions={isActionable ? ownerActions : note ? visitorActions : undefined}
  topAction={note ? noteButton : undefined}
  hoverNote={note ? hoverNote : undefined}
  {sortTag}
/>
