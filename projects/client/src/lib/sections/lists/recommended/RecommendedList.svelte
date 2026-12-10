<script lang="ts">
  import { page } from "$app/state";
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode";
  import { useFilter } from "$lib/features/filters/useFilter";
  import RecommendedModeToggles from "$lib/features/recommendations/RecommendedModeToggles.svelte";
  import { useRecommendedMode } from "$lib/features/recommendations/useRecommendedMode";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import CtaItem from "../components/cta/CtaItem.svelte";
  import DrillableMediaList from "../drilldown/DrillableMediaList.svelte";
  import AnticipatedRecommendedListItem from "./AnticipatedRecommendedListItem.svelte";
  import { extractWatchWindowParam } from "./extractWatchWindowParam";
  import RecommendedListItem from "./RecommendedListItem.svelte";
  import {
    type AnticipatedRecommendedEntry,
    useAnticipatedRecommendedList,
  } from "./useAnticipatedRecommendedList";
  import {
    type RecommendedEntry,
    useRecommendedList,
  } from "./useRecommendedList";

  type RecommendationListProps = {
    title: string;
    drilldownLabel: string;
    type: DiscoverMode;
  };

  const {
    title,
    drilldownLabel,
    type,
  }: RecommendationListProps = $props();
  const { filterMap } = useFilter();
  const { isAnticipated } = useRecommendedMode();

  const cta = $derived({
    type: "recommended" as const,
    mediaType: type === "media" ? undefined : type,
  });

  const isRecommendedEntry = (
    media: RecommendedEntry | AnticipatedRecommendedEntry,
  ): media is RecommendedEntry => "sources" in media;
</script>

{#snippet filters()}
  <RecommendedModeToggles />
{/snippet}

{#snippet ctaItem()}
  <CtaItem {cta} variant="card" />
{/snippet}

{#snippet empty()}
  <CtaItem {cta} variant="placeholder" />
{/snippet}

<DrillableMediaList
  --height-override-card="var(--height-portrait-card-sm)"
  --height-override-list="var(--height-poster-list-sm)"
  id={{
    scope: $isAnticipated ? "anticipated-recommended-list" : "recommended-list",
    key: type,
  }}
  source={{ id: "recommended", type }}
  {title}
  {drilldownLabel}
  {type}
  filter={{
    ...$filterMap,
    ...extractWatchWindowParam(page.url.searchParams),
  }}
  contentKey={String($isAnticipated)}
  {filters}
  useList={(params) =>
    $isAnticipated
      ? useAnticipatedRecommendedList(params)
      : useRecommendedList(params)}
  urlBuilder={() => UrlBuilder.recommended()}
  ctaItem={$isAnticipated ? undefined : ctaItem}
  empty={$isAnticipated ? undefined : empty}
>
  {#snippet item(media)}
    {#if isRecommendedEntry(media)}
      <RecommendedListItem
        type={media.type}
        {media}
        mode={type === "media" ? "mixed" : "standalone"}
      />
    {:else}
      <AnticipatedRecommendedListItem
        type={media.type}
        {media}
        mode={type === "media" ? "mixed" : "standalone"}
      />
    {/if}
  {/snippet}
</DrillableMediaList>
