<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode";
  import { useFilter } from "$lib/features/filters/useFilter";
  import * as m from "$lib/features/i18n/messages.ts";
  import { DEFAULT_PAGE_SIZE } from "$lib/utils/constants";
  import type { Snippet } from "svelte";
  import CtaItem from "../components/cta/CtaItem.svelte";
  import ListMeta from "../components/ListMeta.svelte";
  import { getListUrl } from "../components/list-summary/_internal/getListUrl";
  import DrillableMediaList from "../drilldown/DrillableMediaList.svelte";
  import WatchListItem from "./_internal/WatchListItem.svelte";
  import { useWatchList } from "./useWatchList";
  import { useWatchListItemCount } from "./useWatchListItemCount.ts";
  import { useWatchlistRuntime } from "./useWatchlistRuntime.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import HoardTierTag from "./HoardTierTag.svelte";
  import { toHoardProgress } from "./toHoardProgress.ts";

  type WatchListProps = {
    type?: DiscoverMode;
    drilldownLabel: string;
    empty?: Snippet;
    intent?: "default" | "start";
    showMeta?: boolean;
  };

  const {
    type,
    drilldownLabel,
    intent = "default",
    showMeta = false,
  }: WatchListProps = $props();
  const { filterMap } = useFilter();

  const hasFilters = $derived(Object.keys($filterMap ?? {}).length > 0);
  const isWholeWatchlist = $derived(
    (type ?? "media") === "media" && !hasFilters,
  );

  const { itemCount } = $derived(
    useWatchListItemCount({
      intent,
      type,
      filter: $filterMap,
      limit: DEFAULT_PAGE_SIZE,
    }),
  );
  const { runtime, pace } = useWatchlistRuntime(
    fromRune(() => showMeta && intent === "default" && isWholeWatchlist),
  );

  const hoardTier = $derived.by(() => {
    if (!isWholeWatchlist || intent !== "default") return null;
    if (!$runtime || $itemCount == null) return null;

    return toHoardProgress({
      minutes: $runtime,
      itemCount: $itemCount,
      pace: $pace,
      now: new Date(),
    }).tier;
  });

  const source = $derived(
    intent === "default" ? "watchlist" : "start-watching",
  );

  const cta = $derived({
    type:
      intent === "default"
        ? ("watchlist" as const)
        : ("start-watching" as const),
    mediaType: type === "media" ? undefined : type,
  });

  const cardHeight = $derived(
    intent === "default"
      ? "var(--height-portrait-card-sm)"
      : "var(--height-portrait-card)",
  );
  const listHeight = $derived(
    intent === "default"
      ? "var(--height-poster-list-sm)"
      : "var(--height-poster-list)",
  );
</script>

{#snippet metaInfo()}
  {#if $itemCount == null && intent === "default" && !hasFilters}
    <p class="small">
      <Skeleton width="var(--ni-104)" height="1lh" />
    </p>
  {:else}
    <div class="watchlist-meta">
      {#if hoardTier}
        <HoardTierTag tier={hoardTier} />
      {/if}
      <ListMeta
        itemCount={$itemCount}
        runtime={isWholeWatchlist ? $runtime : undefined}
        {type}
        showOwner={false}
      />
    </div>
  {/if}
{/snippet}

<DrillableMediaList
  --height-override-card={cardHeight}
  --height-override-list={listHeight}
  id={{
    scope: `watch-list-${intent}`,
    key: `${type ?? "media"}`,
  }}
  source={{ id: source, type }}
  title={intent === "default"
    ? m.list_title_watchlist()
    : m.list_title_start_watching()}
  {drilldownLabel}
  {type}
  filter={$filterMap}
  useList={(params) => useWatchList({ intent, ...params })}
  urlBuilder={() => getListUrl({ type: "watchlist", intent })}
  metaInfo={showMeta ? metaInfo : undefined}
>
  {#snippet item(item)}
    <WatchListItem type={item.type} media={item.entry} mode={type} {intent} />
  {/snippet}

  {#snippet ctaItem()}
    <CtaItem {cta} variant="card" />
  {/snippet}

  {#snippet empty()}
    <CtaItem {cta} variant="placeholder" />
  {/snippet}
</DrillableMediaList>

<style>
  .watchlist-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gap-xxs) var(--ni-10);
    min-width: 0;
  }
</style>
