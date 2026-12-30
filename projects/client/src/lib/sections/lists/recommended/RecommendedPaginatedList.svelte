<script lang="ts">
  import { page } from "$app/state";
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode";
  import { useFilter } from "$lib/features/filters/useFilter";
  import { useRecommendedMode } from "$lib/features/recommendations/useRecommendedMode";
  import DrilledMediaList from "../drilldown/DrilledMediaList.svelte";
  import AnticipatedRecommendedListItem from "./AnticipatedRecommendedListItem.svelte";
  import { extractWatchWindowParam } from "./extractWatchWindowParam";
  import RecommendedListItem from "./RecommendedListItem.svelte";
  import { useAnticipatedRecommendedList } from "./useAnticipatedRecommendedList";
  import { useRecommendedList } from "./useRecommendedList";

  type RecommendedListProps = {
    type: DiscoverMode;
  };

  const { type }: RecommendedListProps = $props();
  const { filterMap } = useFilter();
  const { isAnticipated } = useRecommendedMode({ scope: "page" });
</script>

{#if $isAnticipated}
  <DrilledMediaList
    id="view-all-anticipated-recommended-{type}"
    {type}
    filter={{
      ...$filterMap,
      ...extractWatchWindowParam(page.url.searchParams),
    }}
    useList={(params) => useAnticipatedRecommendedList(params)}
  >
    {#snippet item(media)}
      <AnticipatedRecommendedListItem
        type={media.type}
        {media}
        style="summary"
        mode={type === "media" ? "mixed" : "standalone"}
      />
    {/snippet}
  </DrilledMediaList>
{:else}
  <DrilledMediaList
    id="view-all-recommended-{type}"
    {type}
    filter={{
      ...$filterMap,
      ...extractWatchWindowParam(page.url.searchParams),
    }}
    useList={(params) => useRecommendedList(params)}
  >
    {#snippet item(media)}
      <RecommendedListItem
        type={media.type}
        {media}
        style="summary"
        mode={type === "media" ? "mixed" : "standalone"}
      />
    {/snippet}
  </DrilledMediaList>
{/if}
