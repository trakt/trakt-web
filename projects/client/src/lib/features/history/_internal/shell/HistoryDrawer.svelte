<script lang="ts">
  import CalendarSidebar from "$lib/features/calendar/_internal/CalendarSidebar.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MonthlyStats } from "$lib/sections/stats/_internal/utils/computeMonthlyStats.ts";
  import type { Snippet } from "svelte";
  import HistoryStreakTiles from "./HistoryStreakTiles.svelte";

  const {
    onClose,
    stats,
    now,
    monthCard,
  }: {
    onClose: () => void;
    stats: MonthlyStats | Nil;
    now: Date;
    monthCard: Snippet;
  } = $props();
</script>

{#snippet tiles()}
  <HistoryStreakTiles {stats} {now} />
{/snippet}

<CalendarSidebar {onClose} title={m.list_title_history()} after={tiles}>
  {@render monthCard()}
</CalendarSidebar>
