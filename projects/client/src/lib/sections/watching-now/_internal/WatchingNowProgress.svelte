<script lang="ts">
  import DistributionBar from "$lib/components/charts/DistributionBar.svelte";
  import type { NowPlayingItem } from "$lib/requests/models/NowPlayingItem.ts";
  import { toPlaybackClock } from "./toPlaybackClock.ts";
  import { toWatchingProgress } from "./toWatchingProgress.ts";
  import { useWatchingClock } from "./useWatchingClock.ts";

  const {
    nowPlaying,
    layout = "stacked",
  }: { nowPlaying: NowPlayingItem; layout?: "stacked" | "inline" } = $props();

  const clock = useWatchingClock();

  const progress = $derived(
    toWatchingProgress({
      startedAt: nowPlaying.startedAt,
      expiresAt: nowPlaying.expiresAt,
      now: $clock,
    }),
  );

  /* Without both dates there is no bar or countdown to show, only the row. */
  const hasDates = $derived(
    Number.isFinite(nowPlaying.startedAt.getTime()) &&
      Number.isFinite(nowPlaying.expiresAt.getTime()),
  );

  const color = $derived(
    nowPlaying.action === "checkin"
      ? "var(--color-background-purple)"
      : "var(--color-watching-live)",
  );
</script>

{#if !hasDates}
  <!-- Nothing to measure. -->
{:else if layout === "inline"}
  <div class="trakt-watching-now-progress" data-layout="inline">
    <span class="progress-bar">
      <DistributionBar
        fraction={progress.fraction}
        {color}
        animated={false}
        --distribution-bar-track="var(--color-watching-now-progress-track)"
        --distribution-bar-thickness="var(--ni-3)"
      />
    </span>
    <span class="progress-clock is-remaining">
      -{toPlaybackClock(progress.remaining)}
    </span>
  </div>
{:else}
  <div class="trakt-watching-now-progress">
    <DistributionBar
      fraction={progress.fraction}
      {color}
      animated={false}
      --distribution-bar-track="var(--color-watching-now-progress-track)"
    />
    <div class="progress-meta">
      <span class="tag bold">{toPlaybackClock(progress.elapsed)}</span>
      <span class="tag bold secondary">
        -{toPlaybackClock(progress.remaining)}
      </span>
    </div>
  </div>
{/if}

<style lang="scss">
  .trakt-watching-now-progress {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);
    min-width: 0;

    &[data-layout="inline"] {
      flex-direction: row;
      align-items: center;
      gap: var(--ni-8);
      margin-block-start: var(--ni-4);
    }

    .progress-bar {
      flex: 1;
      min-width: 0;
    }

    .progress-clock {
      flex: none;
      min-width: 8ch;
      text-align: end;
      font-size: var(--font-size-tag);
      font-weight: 600;
      line-height: var(--ni-12);
      font-variant-numeric: tabular-nums;
      color: var(--color-text-secondary);
    }

    .progress-meta {
      display: flex;
      justify-content: space-between;
      gap: var(--gap-s);
      font-variant-numeric: tabular-nums;
    }
  }
</style>
