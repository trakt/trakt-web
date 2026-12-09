<script lang="ts">
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode.ts";
  import { useRecentlyWatchedList } from "$lib/sections/lists/stores/useRecentlyWatchedList.ts";
  import type { CollectionSource } from "./CollectionSource.ts";
  import CollectionsForYouSource from "./CollectionsForYouSource.svelte";
  import type { CollectionsForYouResult } from "./CollectionsForYouResult.ts";
  import { pickRecentTitles } from "./pickRecentTitles.ts";
  import { rankCollections } from "./rankCollections.ts";

  const HISTORY_SAMPLE = 40;
  const MAX_TITLES = 8;

  const {
    mode,
    limit,
    onResult,
  }: {
    mode: DiscoverMode;
    limit: number;
    onResult: (result: CollectionsForYouResult) => void;
  } = $props();

  const historyType = $derived(mode === "show" ? "episode" : mode);

  const { list: history, isLoading: isHistoryLoading } = $derived(
    useRecentlyWatchedList({ type: historyType, limit: HISTORY_SAMPLE }),
  );

  const titles = $derived(pickRecentTitles($history, MAX_TITLES));

  const sources = $state<Record<string, CollectionSource>>({});

  const matches = $derived(
    rankCollections(
      titles.flatMap(({ key }) => sources[key] ?? []),
      limit,
    ),
  );

  const isSettled = $derived(
    !$isHistoryLoading && titles.every(({ key }) => key in sources),
  );

  $effect(() => onResult({ matches, isSettled }));
</script>

{#each titles as title (title.key)}
  <CollectionsForYouSource
    {title}
    onSource={(source) => (sources[title.key] = source)}
  />
{/each}
