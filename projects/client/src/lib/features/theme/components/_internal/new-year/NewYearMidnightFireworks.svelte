<script lang="ts">
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { time } from "$lib/utils/timing/time.ts";
  import { midnightFireworks } from "./midnightFireworks.ts";

  const CLOCK_SCALE = 1.1;
  const CANVAS_SCALE = 6;
  const BURSTS = [
    { x: 0, y: 0, size: 2, delay: time.seconds(2.4) },
    { x: -1.35, y: -0.55, size: 1.05, delay: time.seconds(2.6) },
    { x: 1.45, y: -0.3, size: 0.95, delay: time.seconds(2.75) },
    { x: -0.7, y: -1.25, size: 0.8, delay: time.seconds(3.05) },
    { x: 0.85, y: -1.15, size: 0.85, delay: time.seconds(3.25) },
  ];

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);
</script>

{#if !$isReducedMotion}
  <canvas
    class="trakt-new-year-midnight-fireworks"
    style="--canvas-scale: {CANVAS_SCALE}"
    use:midnightFireworks={{
      bursts: BURSTS,
      scale: CANVAS_SCALE / CLOCK_SCALE,
    }}
  ></canvas>
{/if}

<style>
  .trakt-new-year-midnight-fireworks {
    width: calc(var(--centerpiece-size) * var(--canvas-scale));
    height: calc(var(--centerpiece-size) * var(--canvas-scale));

    pointer-events: none;
  }
</style>
