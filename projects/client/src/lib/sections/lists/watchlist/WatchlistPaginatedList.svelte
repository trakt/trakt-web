<script lang="ts">
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode";
  import { useLargeScreenCards } from "$lib/features/large-screen-cards/useLargeScreenCards.ts";
  import { useFilter } from "$lib/features/filters/useFilter";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { multicast } from "$lib/utils/store/multicast";
  import type { Snippet } from "svelte";
  import { combineLatest, map } from "rxjs";
  import DrilledMediaList from "../drilldown/DrilledMediaList.svelte";
  import SortValue from "../user/_internal/SortValue.svelte";
  import type { ListSortProps } from "../user/models/ListSortProps";
  import { useSort } from "../user/useSort";
  import WatchListItem from "./_internal/WatchListItem.svelte";
  import { toRecommendedByKey } from "./toRecommendedByKey";
  import { useWatchList } from "./useWatchList";
  import { useWatchlistRecommendedBy } from "./useWatchlistRecommendedBy";

  type WatchListProps = {
    title?: string;
    type?: DiscoverMode;
    intent?: "default" | "start";
    actions?: Snippet;
    showRecommendedBy?: boolean;
  } & ListSortProps;

  const {
    title,
    type,
    sortBy,
    sortHow,
    intent = "default",
    actions,
    showRecommendedBy = false,
  }: WatchListProps = $props();

  const isRecommendedByEnabled = combineLatest([
    fromRune(() => showRecommendedBy),
    useLargeScreenCards(),
  ]).pipe(
    map(
      ([isShown, isLargeScreenCards]) => isShown && !isLargeScreenCards,
    ),
  );

  function useWatchListWithRecommendedBy(
    params: Parameters<typeof useWatchList>[0],
  ) {
    const watchList = useWatchList(params);
    const items = watchList.list.pipe(multicast());
    const recommendations = useWatchlistRecommendedBy({
      items,
      isEnabled: isRecommendedByEnabled,
    });

    return {
      ...watchList,
      list: combineLatest([items, recommendations]).pipe(
        map(([$items, byKey]) =>
          $items.map((item) => ({
            ...item,
            recommendedBy:
              item.type === "movie" || item.type === "show"
                ? byKey.get(
                    toRecommendedByKey({ type: item.type, id: item.entry.id }),
                  )
                : undefined,
          })),
        ),
      ),
    };
  }

  const { filterMap } = useFilter();
  const sort = $derived(useSort(sortBy));
</script>

<DrilledMediaList
  id="view-all-watchlist-{type}-{intent}"
  {title}
  {type}
  filter={$filterMap}
  useList={(params) =>
    useWatchListWithRecommendedBy({
      ...params,
      intent,
      sortBy,
      sortHow,
    })}
  groupBy={sort.groupBy}
  {actions}
>
  {#snippet item(item)}
    {#snippet sortTag()}
      <SortValue {item} {sortBy} />
    {/snippet}

    <WatchListItem
      type={item.type}
      media={item.entry}
      recommendedBy={item.recommendedBy}
      sortTag={sort.toTag(sortTag)}
      {intent}
      style="summary"
    />
  {/snippet}
</DrilledMediaList>
