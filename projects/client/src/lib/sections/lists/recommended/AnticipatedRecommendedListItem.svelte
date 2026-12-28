<script lang="ts">
  import HideRecommendationAction from "$lib/sections/media-actions/hide-recommendation/HideRecommendationAction.svelte";
  import DefaultMediaItem from "../components/DefaultMediaItem.svelte";
  import DefaultMediaPopupActions from "../components/DefaultMediaPopupActions.svelte";
  import type { MediaCardProps } from "../components/models/MediaCardProps";
  import FollowedPeopleTitleItem from "./_internal/FollowedPeopleTitleItem.svelte";
  import type { ComingSoonEntry } from "./_internal/putFollowedFirst";

  const {
    type,
    media,
    style,
    mode,
  }: MediaCardProps<ComingSoonEntry> = $props();
</script>

{#if media.followedPeople}
  <FollowedPeopleTitleItem
    {type}
    {media}
    {style}
    {mode}
    people={media.followedPeople}
  />
{:else}
  <DefaultMediaItem
    {type}
    {media}
    {style}
    {mode}
    source="recommended"
    canDeemphasize
  >
    {#snippet popupActions()}
      <DefaultMediaPopupActions {media} source="recommended" />
      <HideRecommendationAction {media} />
    {/snippet}
  </DefaultMediaItem>
{/if}
