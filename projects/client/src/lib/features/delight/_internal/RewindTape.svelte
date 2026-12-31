<script lang="ts" module>
  const SLICE_COUNT = 5;
  const SHIFTS = [0, 7, -5, 9, -8, 5, -3, 0];
  const BANDS = [0, 190];

  function toSliceFrames(slice: number): Keyframe[] {
    return SHIFTS.map((shift, step) => ({
      transform: `translateX(${(shift * Math.cos(slice * 1.9 + step)).toFixed(1)}px)`,
      easing: "steps(1, end)",
    }));
  }
</script>

<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { onMount } from "svelte";
  import { MotionCurve } from "../MotionCurve.ts";
  import { playMotion } from "../playMotion.ts";
  import { vibrate } from "../vibrate.ts";
  import { toRewindTime } from "./toRewindTime.ts";

  const REWIND_DURATION = 620;
  const BAND_DURATION = 420;
  const COUNTER_STEPS = 14;

  const {
    src,
    runtime,
    onend,
  }: { src: string; runtime: number; onend: () => void } = $props();

  let root = $state<HTMLElement>();
  let step = $state(0);

  onMount(() => {
    if (!root) return;

    root.querySelectorAll(".tape-slice").forEach((element, slice) =>
      playMotion({
        element,
        keyframes: toSliceFrames(slice),
        options: { duration: REWIND_DURATION },
      }),
    );

    root.querySelectorAll(".tape-band").forEach((element, index) =>
      playMotion({
        element,
        keyframes: [
          { transform: "translateY(-20%)" },
          { transform: "translateY(100%)" },
        ],
        options: {
          duration: BAND_DURATION,
          delay: BANDS.at(index),
          easing: MotionCurve.inOut,
          fill: "both",
        },
      }),
    );

    const counter = setInterval(
      () => (step = Math.min(step + 1, COUNTER_STEPS)),
      REWIND_DURATION / COUNTER_STEPS,
    );
    const end = setTimeout(() => {
      vibrate(10);
      onend();
    }, REWIND_DURATION);

    return () => {
      clearInterval(counter);
      clearTimeout(end);
    };
  });
</script>

<div class="trakt-rewind-tape" aria-hidden="true" bind:this={root}>
  {#each { length: SLICE_COUNT } as _, slice (slice)}
    <div
      class="tape-slice"
      style:--slice-start="{(slice * 100) / SLICE_COUNT}%"
      style:--slice-end="{100 - ((slice + 1) * 100) / SLICE_COUNT}%"
    >
      <CrossOriginImage {src} alt="" animate={false} loading="eager" />
    </div>
  {/each}

  {#each BANDS as band (band)}
    <div class="tape-band"></div>
  {/each}

  <p class="tape-counter bold" dir="ltr">
    {toRewindTime(runtime, step / COUNTER_STEPS)}
  </p>
</div>

<style>
  .trakt-rewind-tape {
    position: absolute;
    inset: 0;
    z-index: var(--layer-raised);

    overflow: hidden;
    border-radius: var(--border-radius-xxl);
    background-color: var(--color-card-background);
    pointer-events: none;
  }

  .tape-slice {
    position: absolute;
    inset: 0;
    clip-path: inset(var(--slice-start) 0 var(--slice-end) 0);

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .tape-band {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to bottom,
      transparent,
      color-mix(in srgb, var(--shade-10) 9%, transparent) 10%,
      transparent 20%
    );
  }

  .tape-counter {
    position: absolute;
    inset-block-start: var(--ni-12);
    inset-inline: 0;

    margin: 0 auto;
    width: fit-content;
    padding: var(--ni-4) var(--ni-10);
    border-radius: var(--border-radius-s);

    background-color: color-mix(in srgb, var(--shade-940) 72%, transparent);
    color: var(--shade-10);
    font-variant-numeric: tabular-nums;
  }
</style>
