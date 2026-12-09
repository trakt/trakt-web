<script lang="ts">
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import { manageListsDrawerStore } from "$lib/sections/components/lists-drawer/manageListsDrawerStore";
  import TrackAction from "$lib/sections/media-actions/mark-as-watched/TrackAction.svelte";
  import SummaryActionsBar from "$lib/sections/summary/components/_internal/SummaryActionsBar.svelte";
  import BookmarkAction from "$lib/sections/summary/components/_internal/BookmarkAction.svelte";
  import MediaPopupActions from "./MediaPopupActions.svelte";
  import type { Snippet } from "svelte";
  import TrailerButton from "$lib/sections/summary/components/_internal/TrailerButton.svelte";

  const {
    media,
    title,
    trailing,
  }: { media: MediaEntry; title: string; trailing?: Snippet } = $props();

  const targetProps = $derived({
    title: media.title,
    type: media.type,
    media,
  });
</script>

{#snippet popupActions()}
  <MediaPopupActions
    {media}
    {title}
    onListAction={() =>
      manageListsDrawerStore.open({
        target: { type: media.type, media },
        title,
      })}
  />
{/snippet}

<SummaryActionsBar popup={{ actions: popupActions, title }} {trailing}>
  <TrackAction {...targetProps} />
  <span class="trakt-media-actions-start">
    <BookmarkAction {media} />
    <span class="trakt-media-actions-trailer">
      <TrailerButton slug={media.slug} trailer={media.trailer} style="action" />
    </span>
  </span>
</SummaryActionsBar>

<style>
  .trakt-media-actions-start,
  .trakt-media-actions-trailer {
    display: contents;
  }
</style>
