<script lang="ts">
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode";
  import { useOfflineActions } from "$lib/features/offline/useOfflineActions.ts";
  import { useLargeScreenCards } from "$lib/features/large-screen-cards/useLargeScreenCards.ts";
  import { useFilter } from "$lib/features/filters/useFilter";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { multicast } from "$lib/utils/store/multicast";
  import { writable } from "$lib/utils/store/WritableSubject";
  import type { Snippet } from "svelte";
  import { combineLatest, map, tap } from "rxjs";
  import DrilledMediaList from "../drilldown/DrilledMediaList.svelte";
  import SortValue from "../user/_internal/SortValue.svelte";
  import type { ListSortProps } from "../user/models/ListSortProps";
  import { useSort } from "../user/useSort";
  import type { CleanupDeckItem } from "./_internal/CleanupDeckItem";
  import { isPendingRemoval } from "./_internal/isPendingRemoval";
  import { toCleanupDeckItems } from "./_internal/toCleanupDeckItems";
  import { toCleanupTarget } from "./_internal/toCleanupTarget";
  import CleanupDeck from "./_internal/CleanupDeck.svelte";
  import WatchListItem from "./_internal/WatchListItem.svelte";
  import WatchlistCleanupBar from "./WatchlistCleanupBar.svelte";
  import { toRecommendedByKey } from "./toRecommendedByKey";
  import { useWatchList } from "./useWatchList";
  import { useWatchlistCleanup } from "./useWatchlistCleanup";
  import { useConfirm } from "$lib/features/confirmation/useConfirm.ts";
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType.ts";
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

  const { actions: offlineActions } = useOfflineActions();
  const cleanup = useWatchlistCleanup();
  const { confirm } = useConfirm();
  const isCleanup = $derived(sortBy === "cleanup");
  const reviewable = writable<CleanupDeckItem[]>([]);
  const removable = $derived($reviewable.map(({ target }) => target));
  let deckItems = $state<CleanupDeckItem[] | null>(null);

  function useWatchListWithRecommendedBy(
    params: Parameters<typeof useWatchList>[0],
  ) {
    const watchList = useWatchList(params);
    const hidesPendingRemovals = isCleanup;
    const items = watchList.list.pipe(multicast());
    const recommendations = useWatchlistRecommendedBy({
      items,
      isEnabled: isRecommendedByEnabled,
    });

    return {
      ...watchList,
      list: combineLatest([items, recommendations, offlineActions]).pipe(
        map(([$items, byKey, $actions]) =>
          $items
            .filter(
              (item) =>
                !hidesPendingRemovals ||
                !isPendingRemoval({ item, actions: $actions }),
            )
            .map((item) => ({
            ...item,
            recommendedBy:
              item.type === "movie" || item.type === "show"
                ? byKey.get(
                    toRecommendedByKey({ type: item.type, id: item.entry.id }),
                  )
                : undefined,
          })),
        ),
        tap(($items) => reviewable.set(toCleanupDeckItems($items))),
      ),
    };
  }

  const { filterMap } = useFilter();
  const sort = $derived(useSort(sortBy));
</script>

{#if isCleanup && removable.length > 0}
  <WatchlistCleanupBar
    count={removable.length}
    onRemoveAll={confirm({
      type: ConfirmationType.CleanUpWatchlist,
      count: removable.length,
      onConfirm: () => cleanup.removeAll(removable),
    })}
    onReview={() => {
      cleanup.openReview();
      deckItems = $reviewable;
    }}
  />
{/if}

{#if deckItems}
  <CleanupDeck
    items={deckItems}
    onDrop={cleanup.dropTitle}
    onKeep={cleanup.keepTitle}
    onDone={cleanup.finishReview}
    onUndoAll={cleanup.restoreAll}
    onClose={() => (deckItems = null)}
  />
{/if}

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
    {@const target = isCleanup && item.cleanupReasons?.length ? toCleanupTarget(item) : undefined}
    {#snippet sortTag()}
      <SortValue {item} {sortBy} />
    {/snippet}

    <WatchListItem
      type={item.type}
      media={item.entry}
      recommendedBy={item.recommendedBy}
      cleanup={target
        ? {
            reasons: item.cleanupReasons ?? [],
            onRemove: () => cleanup.removeTitle(target),
          }
        : undefined}
      sortTag={sort.toTag(sortTag)}
      {intent}
      style="summary"
    />
  {/snippet}
</DrilledMediaList>
