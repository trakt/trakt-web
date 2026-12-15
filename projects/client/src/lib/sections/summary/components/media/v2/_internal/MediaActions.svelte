<script lang="ts">
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import { manageListsDrawerStore } from "$lib/sections/components/lists-drawer/manageListsDrawerStore";
  import TrackAction from "$lib/sections/media-actions/mark-as-watched/TrackAction.svelte";
  import SummaryActionsBar from "$lib/sections/summary/components/_internal/SummaryActionsBar.svelte";
  import BookmarkAction from "$lib/sections/summary/components/_internal/BookmarkAction.svelte";
  import MediaPopupActions from "./MediaPopupActions.svelte";
  import MediaShareButton from "./MediaShareButton.svelte";
  import TrailerButton from "$lib/sections/summary/components/_internal/TrailerButton.svelte";

  const { media, title }: { media: MediaEntry; title: string } = $props();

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

<SummaryActionsBar popup={{ actions: popupActions, title }}>
  <TrackAction {...targetProps} />
  <BookmarkAction {media} />
  <TrailerButton slug={media.slug} trailer={media.trailer} style="action" />
  <RenderFor audience="all" device={["mobile", "tablet-sm"]}>
    <MediaShareButton {title} {media} iconSize="small" />
  </RenderFor>
</SummaryActionsBar>
