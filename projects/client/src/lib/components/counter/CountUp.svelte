<script lang="ts">
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import type { CountUpProps } from "./_internal/CountUpProps.ts";

  const { value, active, format, duration }: CountUpProps = $props();

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  let shown = $state(0);

  $effect(() => {
    const target = value;
    if (!active) return;

    if ($isReducedMotion) {
      shown = target;
      return;
    }

    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      shown = target * (1 - Math.pow(1 - progress, 3));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  });
</script>

<span class="trakt-count-up">{format(active ? shown : 0)}</span>

<style>
  .trakt-count-up {
    font: inherit;
    color: inherit;
    font-variant-numeric: tabular-nums;
  }
</style>
