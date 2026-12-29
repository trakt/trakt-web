<script lang="ts">
  import HideRecommendationAction from "$lib/sections/media-actions/hide-recommendation/HideRecommendationAction.svelte";
  import DefaultMediaItem from "../components/DefaultMediaItem.svelte";
  import DefaultMediaPopupActions from "../components/DefaultMediaPopupActions.svelte";
  import type { MediaCardProps } from "../components/models/MediaCardProps";
  import type { ComingSoonEntry } from "./_internal/putFollowedFirst";

  const {
    type,
    media,
    style,
    mode,
  }: MediaCardProps<ComingSoonEntry> = $props();
</script>

{#snippet lengthTag()}{/snippet}

{#if media.followedPeople}
  <DefaultMediaItem
    {type}
    {media}
    {style}
    {mode}
    {lengthTag}
    variant="coming-soon"
    people={media.followedPeople}
    source="followed-people-titles"
  />
{:else}
  <DefaultMediaItem
    {type}
    {media}
    {style}
    {mode}
    {lengthTag}
    variant="coming-soon"
    source="recommended"
    canDeemphasize
  >
    {#snippet popupActions()}
      <DefaultMediaPopupActions {media} source="recommended" />
      <HideRecommendationAction {media} />
    {/snippet}
  </DefaultMediaItem>
{/if}
