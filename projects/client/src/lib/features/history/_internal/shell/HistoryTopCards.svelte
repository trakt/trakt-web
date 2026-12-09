<script lang="ts">
  import type { Snippet } from "svelte";
  import HistoryStreakCard from "./HistoryStreakCard.svelte";

  const {
    layout,
    monthCard,
    streakCount,
    now,
    isLive,
  }: {
    layout: "tablet" | "phone";
    monthCard: Snippet;
    streakCount: number;
    now: Date;
    isLive: boolean;
  } = $props();
</script>

<div class="trakt-history-top-cards" data-layout={layout}>
  <HistoryStreakCard count={streakCount} {layout} {now} {isLive} />
  {#if layout === "tablet"}
    {@render monthCard()}
  {/if}
</div>

<style lang="scss">
  .trakt-history-top-cards {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--gap-m);

    &[data-layout="tablet"] {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
