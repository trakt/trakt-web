<script lang="ts">
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import type { MediaType } from "$lib/requests/models/MediaType";
  import type { CleanupReason } from "$lib/requests/models/CleanupReason";
  import type { RecommendedBy } from "$lib/requests/models/RecommendedBy";
  import { useLargeScreenCards } from "$lib/features/large-screen-cards/useLargeScreenCards.ts";
  import { resolveItemCardStyle } from "$lib/sections/lists/utils/resolveItemCardStyle.ts";
  import type { Snippet } from "svelte";
  import DefaultMediaItem from "../../components/DefaultMediaItem.svelte";
  import CleanupReasonTags from "./CleanupReasonTags.svelte";
  import CleanupRemoveButton from "./CleanupRemoveButton.svelte";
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
    cleanup,
  }: {
    intent?: "default" | "start";
    style?: "cover" | "summary";
    type: MediaType;
    media: MediaEntry;
    mode?: DiscoverMode;
    sortTag?: Snippet;
    recommendedBy?: RecommendedBy;
    cleanup?: { reasons: CleanupReason[]; onRemove: () => void };
  } = $props();

  const isLargeScreenCards = useLargeScreenCards();
  const isSummary = $derived(
    resolveItemCardStyle(style, $isLargeScreenCards) === "summary",
  );
  const hasRecommendedByTag = $derived(recommendedBy != null && isSummary);
</script>

{#snippet cleanupSummaryTags()}
  {#if cleanup}
    <CleanupReasonTags reasons={cleanup.reasons} layout="row" />
  {/if}
{/snippet}

{#snippet cleanupCoverTag()}
  {#if cleanup}
    <CleanupReasonTags reasons={cleanup.reasons} layout="stack" />
  {/if}
{/snippet}

{#snippet cleanupRemove()}
  {#if cleanup}
    <CleanupRemoveButton title={media.title} onRemove={cleanup.onRemove} />
  {/if}
{/snippet}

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
  {@const tag = cleanup
    ? isSummary ? undefined : cleanupCoverTag
    : hasRecommendedByTag ? recommendedByTag : undefined}
  {@const hasCleanupSummary = cleanup != null && isSummary}
  <DefaultMediaItem
    mode={mode === "media" ? "mixed" : "standalone"}
    {type}
    {media}
    {style}
    sortTag={hasCleanupSummary ? cleanupSummaryTags : sortTag}
    {tag}
    hasDetailsTag={!hasCleanupSummary}
    leadingAction={cleanup ? cleanupRemove : undefined}
    popupActions={cleanup ? null : undefined}
    source="watchlist"
  />
{/if}
