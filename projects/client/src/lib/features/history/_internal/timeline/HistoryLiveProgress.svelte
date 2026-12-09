<script lang="ts">
  import DistributionBar from "$lib/components/charts/DistributionBar.svelte";
  import { toWatchingProgress } from "$lib/sections/watching-now/_internal/toWatchingProgress.ts";
  import { useWatchingClock } from "$lib/sections/watching-now/_internal/useWatchingClock.ts";
  import type { HistoryLivePlay } from "../models/HistoryLivePlay.ts";

  const { live }: { live: HistoryLivePlay } = $props();

  const clock = useWatchingClock();

  const fraction = $derived(
    toWatchingProgress({
      startedAt: live.startedAt,
      expiresAt: live.expiresAt,
      now: $clock,
    }).fraction,
  );
</script>

<div class="history-live-progress" aria-hidden="true">
  <DistributionBar
    {fraction}
    color="var(--color-watching-live)"
    animated={false}
    rounded
    --distribution-bar-track="var(--color-watching-now-progress-track)"
    --distribution-bar-thickness="var(--ni-3)"
  />
</div>

<style>
  .history-live-progress {
    position: absolute;
    inset-inline: 0;
    top: 0;

    box-sizing: border-box;
    height: var(--height-landscape-card-cover);
    padding-inline: var(--ni-12);
    padding-bottom: var(--ni-40);

    display: flex;
    align-items: flex-end;

    pointer-events: none;

    :global(.trakt-distribution-bar) {
      flex: 1;
    }
  }
</style>
