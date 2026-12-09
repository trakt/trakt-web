<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import StreakGlyphIcon from "$lib/sections/stats/_internal/icons/StreakGlyphIcon.svelte";

  const { days }: { days: number } = $props();

  const daysLabel = $derived(
    days === 1
      ? m.text_history_streak_pill_days_one({ count: days })
      : m.text_history_streak_pill_days_other({ count: days }),
  );
</script>

<p class="trakt-history-streak-pill">
  <span class="history-streak-pill-flame" aria-hidden="true">
    <StreakGlyphIcon />
  </span>
  <span class="no-wrap">
    {m.text_history_streak_pill_lead()}
    <span class="bold history-streak-pill-days">{daysLabel}</span>
  </span>
</p>

<style>
  .trakt-history-streak-pill {
    box-sizing: border-box;
    height: var(--ni-28);
    padding-inline: var(--ni-10);

    display: inline-flex;
    align-items: center;
    gap: var(--gap-xs);

    border-radius: var(--border-radius-pill);
    background-color: var(--color-history-streak-note-background);
    color: var(--color-history-streak-pill-text);
    font-size: var(--font-size-text-small);
  }

  .history-streak-pill-flame {
    --streak-glyph-fill: color-mix(
      in srgb,
      var(--color-calendar-streak-indicator) 45%,
      transparent
    );

    display: flex;
    color: var(--color-calendar-streak-indicator);

    :global(svg) {
      width: var(--ni-14);
      height: var(--ni-14);
    }
  }

  .history-streak-pill-days {
    color: var(--color-text-primary);
  }
</style>
