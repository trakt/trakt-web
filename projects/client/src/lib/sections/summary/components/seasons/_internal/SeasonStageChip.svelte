<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import { useShowWatchedEpisodes } from "$lib/sections/lists/season/_internal/useShowWatchedEpisodes.ts";
  import { seasonLabel } from "$lib/utils/intl/seasonLabel.ts";
  import SignalChip from "../../_internal/SignalChip.svelte";

  type SeasonStageChipProps = {
    show: ShowEntry;
    currentSeason: number;
    airedCount: number;
  };

  const { show, currentSeason, airedCount }: SeasonStageChipProps = $props();

  const { watchedBySeason } = $derived(
    useShowWatchedEpisodes({ showId: show.id }),
  );

  const watched = $derived($watchedBySeason?.get(currentSeason)?.size ?? 0);
  const fraction = $derived(
    airedCount === 0 ? 0 : Math.min(1, watched / airedCount),
  );

  const signal = $derived({
    key: "reality" as const,
    color: "var(--color-text-primary)",
    glyph: {
      segments: 1,
      filled: 0,
      percent: Math.round(fraction * 100),
      center: null,
    },
  });
</script>

<SignalChip
  {signal}
  label={`${seasonLabel(currentSeason)} · ${m.text_season_progress_watched_count({ watched, total: airedCount })}`}
/>
