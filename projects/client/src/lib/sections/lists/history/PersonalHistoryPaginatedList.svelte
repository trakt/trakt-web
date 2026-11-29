<script lang="ts">
  import HistoryCalendar from "$lib/features/calendar/HistoryCalendar.svelte";
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode";
  import { useFilter } from "$lib/features/filters/useFilter";
  import { findEarlierHistoryDate } from "../stores/findEarlierHistoryDate.ts";
  import { useHistoryCalendar } from "../stores/useHistoryCalendar.ts";
  import { toRecentlyWatchedType } from "./_internal/toRecentlyWatchedType";
  import RecentlyWatchedItem from "./RecentlyWatchedItem.svelte";

  const { mode, syncId }: { mode?: DiscoverMode; syncId?: number } = $props();

  const historyType = $derived(toRecentlyWatchedType(mode));

  const { filterMap } = useFilter();

  const sourceKey = $derived(
    `${historyType}:${JSON.stringify($filterMap)}:${syncId}`,
  );

  const useSource = ({ start, days }: { start: Date; days: number }) =>
    useHistoryCalendar({
      start,
      days,
      type: historyType,
      filter: $filterMap,
      syncId,
    });

  const findEarlierDate = (before: Date) =>
    findEarlierHistoryDate({
      before,
      type: historyType,
      filter: $filterMap,
      syncId,
    });

  const now = new Date();
</script>

<HistoryCalendar
  {useSource}
  {sourceKey}
  layout="list"
  maxDate={now}
  {findEarlierDate}
>
  {#snippet item(media)}
    <RecentlyWatchedItem {media} style="summary" isActionable />
  {/snippet}
</HistoryCalendar>
