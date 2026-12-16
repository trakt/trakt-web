<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import { useIsYirOpen } from "$lib/sections/yir/useIsYirOpen.ts";
  import { useAllTimeStats } from "../stores/useAllTimeStats.ts";
  import AllTimeStatsDrawerLink from "./_internal/AllTimeStatsDrawerLink.svelte";
  import StatsCard from "./_internal/StatsCard.svelte";
  import { toYearToDateYear } from "./_internal/toYearToDateYear.ts";
  import YearInReviewLink from "./_internal/YearInReviewLink.svelte";

  const { stats, isLoading } = useAllTimeStats();

  const reviewYear = toYearToDateYear(new Date());
  const isYearInReviewOpen = useIsYirOpen(reviewYear);
</script>

<StatsCard title={m.text_all_time()} stats={$stats} isLoading={$isLoading}>
  {#snippet action()}
    {#if $isYearInReviewOpen}
      <AllTimeStatsDrawerLink variant="inline" />
    {/if}
  {/snippet}
  {#snippet footer()}
    <div class="all-time-footer">
      {#if $isYearInReviewOpen}
        <YearInReviewLink year={reviewYear} source="profile" />
      {:else}
        <AllTimeStatsDrawerLink />
      {/if}
    </div>
  {/snippet}
</StatsCard>

<style lang="scss">
  .all-time-footer {
    display: flex;

    :global(.trakt-year-in-review-link),
    :global(.trakt-all-time-stats-drawer-link),
    :global(.trakt-button-link) {
      width: 100%;
    }
  }
</style>
