<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import { toPlaybackClock } from "$lib/sections/watching-now/_internal/toPlaybackClock.ts";
  import { toWatchingProgress } from "$lib/sections/watching-now/_internal/toWatchingProgress.ts";
  import { useWatchingClock } from "$lib/sections/watching-now/_internal/useWatchingClock.ts";
  import type { HistoryLivePlay } from "../models/HistoryLivePlay.ts";

  const { live }: { live: HistoryLivePlay } = $props();

  const clock = useWatchingClock();

  const remaining = $derived(
    toPlaybackClock(
      toWatchingProgress({
        startedAt: live.startedAt,
        expiresAt: live.expiresAt,
        now: $clock,
      }).remaining,
    ),
  );
</script>

<p
  class="history-live-remaining bold"
  aria-label={m.label_history_live_remaining({ time: remaining })}
>
  −{remaining}
</p>

<style>
  .history-live-remaining {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
</style>
