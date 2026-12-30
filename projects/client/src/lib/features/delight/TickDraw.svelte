<script lang="ts" module>
  import { MotionCurve } from "./MotionCurve.ts";

  const STROKES = [
    {
      path: "M3.2 8.2L7.8 12.05",
      delay: 0,
      duration: 90,
      easing: MotionCurve.inOut,
    },
    {
      path: "M.65 11.3L11.35 20.25",
      delay: 0,
      duration: 150,
      easing: MotionCurve.inOut,
    },
    {
      path: "M8.2 16.3L19.75 2.5",
      delay: 110,
      duration: 210,
      easing: MotionCurve.out,
    },
    {
      path: "M12.55 17.35L22.8 5.05",
      delay: 230,
      duration: 190,
      easing: MotionCurve.out,
    },
  ];
</script>

<script lang="ts">
  import { prefersReducedMotion } from "$lib/utils/devices/prefersReducedMotion.ts";
  import { onMount } from "svelte";
  import DelightGlow from "./_internal/DelightGlow.svelte";
  import { MotionDuration } from "./MotionDuration.ts";
  import { playMotion } from "./playMotion.ts";
  import { squash } from "./squash.ts";
  import { vibrate } from "./vibrate.ts";

  let root = $state<HTMLElement>();
  let ring = $state<HTMLElement>();

  onMount(() => {
    if (!root || !ring || prefersReducedMotion()) return;

    squash({ element: root.closest("button, a") });
    vibrate(8);

    root.querySelectorAll("path").forEach((element, index) => {
      const stroke = STROKES.at(index);
      if (!stroke) return;

      const { delay, duration, easing } = stroke;
      playMotion({
        element,
        keyframes: [
          { strokeDashoffset: 1, opacity: 1 },
          { strokeDashoffset: 0, opacity: 1 },
        ],
        options: { delay, duration, easing, fill: "backwards" },
      });
    });

    playMotion({
      element: ring,
      keyframes: [
        { transform: "scale(0.3)", opacity: 0.9 },
        { transform: "scale(1)", opacity: 0 },
      ],
      options: { duration: MotionDuration.medium, easing: MotionCurve.out },
    });
  });
</script>

<span class="trakt-tick-draw" bind:this={root}>
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    {#each STROKES as { path } (path)}
      <path
        d={path}
        pathLength="1"
        stroke="currentColor"
        stroke-width="2"
        stroke-dasharray="1 1"
      />
    {/each}
  </svg>
  <span class="tick-ring" bind:this={ring}></span>
  <DelightGlow />
</span>

<style>
  .trakt-tick-draw {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;

    color: var(--color-delight-accent);
  }

  .tick-ring {
    position: absolute;
    top: 50%;
    left: 50%;
    width: var(--ni-48);
    height: var(--ni-48);
    margin: calc(var(--ni-48) / -2);
    box-sizing: border-box;
    border: var(--ni-2) solid var(--color-delight-accent);
    border-radius: 50%;
    opacity: 0;
    pointer-events: none;
  }
</style>
