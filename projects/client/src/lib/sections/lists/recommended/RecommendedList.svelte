<script lang="ts">
  import { page } from "$app/state";
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode";
  import { useFilter } from "$lib/features/filters/useFilter";
  import RecommendedModeToggles from "$lib/features/recommendations/RecommendedModeToggles.svelte";
  import { useRecommendedMode } from "$lib/features/recommendations/useRecommendedMode";
  import { useCanFollowPeople } from "$lib/sections/follow-people/useCanFollowPeople";
  import FollowPeopleCard from "$lib/sections/follow-people/FollowPeopleCard.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import CtaItem from "../components/cta/CtaItem.svelte";
  import RecommendedModeMetaInfo from "../components/RecommendedModeMetaInfo.svelte";
  import DrillableMediaList from "../drilldown/DrillableMediaList.svelte";
  import AnticipatedRecommendedListItem from "./AnticipatedRecommendedListItem.svelte";
  import { extractWatchWindowParam } from "./extractWatchWindowParam";
  import RecommendedListItem from "./RecommendedListItem.svelte";
  import { useComingSoonRow } from "./useComingSoonRow";
  import { useRecommendedRow } from "./useRecommendedRow";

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
  const canFollowPeople = useCanFollowPeople();

  const heights = $derived(
    $canFollowPeople
      ? {
          card: "var(--height-portrait-card)",
          list: "var(--height-poster-list)",
        }
      : {
          card: "var(--height-portrait-card-sm)",
          list: "var(--height-poster-list-sm)",
        },
  );

  const cta = $derived({
    type: "recommended" as const,
    mediaType: type === "media" ? undefined : type,
  });
</script>

{#snippet actions()}
  <RecommendedModeToggles />
{/snippet}

{#snippet metaInfo()}
  <RecommendedModeMetaInfo />
{/snippet}

{#if $isAnticipated}
  <DrillableMediaList
    --height-override-card={heights.card}
    --height-override-list={heights.list}
    id={{
      scope: "anticipated-recommended-list",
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
    {actions}
    {metaInfo}
    useList={(params) => useComingSoonRow(params)}
    urlBuilder={() => UrlBuilder.recommended()}
  >
    {#snippet item(entry)}
      {#if entry.type === "follow-card"}
        <FollowPeopleCard />
      {:else}
        <AnticipatedRecommendedListItem
          type={entry.type}
          media={entry}
          mode={type === "media" ? "mixed" : "standalone"}
        />
      {/if}
    {/snippet}
  </DrillableMediaList>
{:else}
  <DrillableMediaList
    --height-override-card={heights.card}
    --height-override-list={heights.list}
    id={{
      scope: "recommended-list",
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
    {actions}
    {metaInfo}
    useList={(params) => useRecommendedRow(params)}
    urlBuilder={() => UrlBuilder.recommended()}
  >
    {#snippet item(entry)}
      {#if entry.type === "follow-card"}
        <FollowPeopleCard />
      {:else}
        <RecommendedListItem
          type={entry.type}
          media={entry}
          mode={type === "media" ? "mixed" : "standalone"}
        />
      {/if}
    {/snippet}

    {#snippet ctaItem()}
      <CtaItem {cta} variant="card" />
    {/snippet}

    {#snippet empty()}
      <CtaItem {cta} variant="placeholder" />
    {/snippet}
  </DrillableMediaList>
{/if}
