<script lang="ts">
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import type { MediaType } from "$lib/requests/models/MediaType";
  import type { RecommendedBy } from "$lib/requests/models/RecommendedBy";
  import { useLargeScreenCards } from "$lib/features/large-screen-cards/useLargeScreenCards.ts";
  import { resolveItemCardStyle } from "$lib/sections/lists/utils/resolveItemCardStyle.ts";
  import type { Snippet } from "svelte";
  import DefaultMediaItem from "../../components/DefaultMediaItem.svelte";
  import RecommendedByTag from "./RecommendedByTag.svelte";
  import StartWatchingItem from "./StartWatchingItem.svelte";

  const {
    intent = "default",
    style = "cover",
    type,
    media,
    mode,
    sortTag,
    recommendedBy,
  }: {
    intent?: "default" | "start";
    style?: "cover" | "summary";
    type: MediaType;
    media: MediaEntry;
    mode?: DiscoverMode;
    sortTag?: Snippet;
    recommendedBy?: RecommendedBy;
  } = $props();

  const isLargeScreenCards = useLargeScreenCards();
  const hasRecommendedByTag = $derived(
    recommendedBy != null &&
      resolveItemCardStyle(style, $isLargeScreenCards) === "summary",
  );
</script>

{#snippet recommendedByTag()}
  {#if recommendedBy}
    <RecommendedByTag {recommendedBy} />
  {/if}
{/snippet}

{#if intent === "start"}
  <StartWatchingItem
    entry={media}
    {style}
    {sortTag}
    recommendedByTag={hasRecommendedByTag ? recommendedByTag : undefined}
  />
{:else}
  <DefaultMediaItem
    mode={mode === "media" ? "mixed" : "standalone"}
    {type}
    {media}
    {style}
    {sortTag}
    tag={hasRecommendedByTag ? recommendedByTag : undefined}
    source="watchlist"
  />
{/if}
