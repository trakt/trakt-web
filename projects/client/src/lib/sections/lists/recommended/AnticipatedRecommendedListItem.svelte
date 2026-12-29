<script lang="ts">
  import type { ComingSoonEntry } from "$lib/requests/models/ComingSoonEntry";
  import { useCanFollowPeople } from "$lib/sections/follow-people/useCanFollowPeople";
  import HideRecommendationAction from "$lib/sections/media-actions/hide-recommendation/HideRecommendationAction.svelte";
  import DefaultMediaItem from "../components/DefaultMediaItem.svelte";
  import DefaultMediaPopupActions from "../components/DefaultMediaPopupActions.svelte";
  import type { MediaCardProps } from "../components/models/MediaCardProps";

  const {
    type,
    media,
    style,
    mode,
  }: MediaCardProps<ComingSoonEntry> = $props();

  const canFollowPeople = useCanFollowPeople();
  const people = $derived(
    $canFollowPeople ? media.followedPeople : undefined,
  );
</script>

{#snippet lengthTag()}{/snippet}

<DefaultMediaItem
  {type}
  {media}
  {style}
  {mode}
  {lengthTag}
  variant="coming-soon"
  {people}
  source={people ? "followed-people-titles" : "recommended"}
  canDeemphasize
>
  {#snippet popupActions()}
    <DefaultMediaPopupActions {media} source="recommended" />
    <HideRecommendationAction {media} />
  {/snippet}
</DefaultMediaItem>
