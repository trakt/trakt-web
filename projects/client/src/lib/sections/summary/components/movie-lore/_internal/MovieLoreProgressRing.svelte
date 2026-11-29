<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";

  const { seenCount, totalCount }: {
    seenCount: number;
    totalCount: number;
  } = $props();

  const RADIUS = 24;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

  const isComplete = $derived(seenCount === totalCount);
  const seenLength = $derived((seenCount / totalCount) * CIRCUMFERENCE);
</script>

<div
  class="trakt-movie-lore-progress-ring"
  data-state={isComplete ? "complete" : "partial"}
  role="img"
  aria-label={m.text_movie_lore_progress_must_watch({
    count: seenCount,
    total: totalCount,
  })}
>
  <svg viewBox="0 0 56 56" aria-hidden="true">
    <circle class="ring-track" cx="28" cy="28" r={RADIUS} />
    {#if seenCount > 0}
      <circle
        class="ring-seen"
        cx="28"
        cy="28"
        r={RADIUS}
        stroke-dasharray="{seenLength} {CIRCUMFERENCE}"
      />
    {/if}
  </svg>
  <span class="ring-count bold small" aria-hidden="true">
    {seenCount}/{totalCount}
  </span>
</div>

<style lang="scss">
  .trakt-movie-lore-progress-ring {
    --ring-seen-color: var(--color-vip-border-accent);

    position: relative;
    flex-shrink: 0;
    width: var(--ni-56);
    height: var(--ni-56);

    &[data-state="complete"] {
      --ring-seen-color: var(--viz-positive);
    }

    svg {
      display: block;
      width: 100%;
      height: 100%;
      transform: rotate(-90deg);
    }

    circle {
      fill: none;
      stroke-width: 5;
    }

    .ring-track {
      stroke: color-mix(in srgb, var(--color-text-primary) 12%, transparent);
    }

    .ring-seen {
      stroke: var(--ring-seen-color);
      stroke-linecap: round;
    }

    .ring-count {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
</style>
