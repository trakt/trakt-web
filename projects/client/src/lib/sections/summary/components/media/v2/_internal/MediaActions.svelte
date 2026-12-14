<script lang="ts">
  import { page } from "$app/state";
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import { manageListsDrawerStore } from "$lib/sections/components/lists-drawer/manageListsDrawerStore";
  import TrackAction from "$lib/sections/media-actions/mark-as-watched/TrackAction.svelte";
  import SummaryActionsBar from "$lib/sections/summary/components/_internal/SummaryActionsBar.svelte";
  import BookmarkAction from "$lib/sections/summary/components/_internal/BookmarkAction.svelte";
  import MediaPopupActions from "./MediaPopupActions.svelte";
  import { openGraphUrlBuilder } from "$lib/sections/layout/_internal/openGraphUrlBuilder";
  import type { Snippet } from "svelte";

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

  const image = $derived(
    openGraphUrlBuilder({
      url: page.url,
      type: media.type,
      slug: page.params.slug ?? media.slug,
    }),
  );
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
    <span class="trakt-media-actions-share">
      <ShareButton {title} {image} source={{ id: "media", type: media.type }} />
    </span>
  </span>
</SummaryActionsBar>

<style>
  .trakt-media-actions-start,
  .trakt-media-actions-share {
    display: contents;
  }
</style>
