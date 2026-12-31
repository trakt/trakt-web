<script lang="ts">
  import BookmarkIcon from "$lib/components/icons/BookmarkIcon.svelte";
  import { prefersReducedMotion } from "$lib/utils/devices/prefersReducedMotion.ts";
  import { onMount } from "svelte";
  import DelightGlow from "./_internal/DelightGlow.svelte";
  import { MotionCurve } from "./MotionCurve.ts";
  import { MotionDuration } from "./MotionDuration.ts";
  import { MotionSpring } from "./MotionSpring.ts";
  import { playMotion } from "./playMotion.ts";
  import { vibrate } from "./vibrate.ts";

  const SWING_DEGREES = [0, 9, -6, 3, -1, 0];
  const SWING_DELAY = 90;

  const {
    size = "small",
    onsettled,
  }: { size?: "small" | "normal"; onsettled: () => void } = $props();

  let ribbon = $state<HTMLElement>();
  let fill = $state<HTMLElement>();

  onMount(() => {
    const settle = setTimeout(onsettled, MotionSpring.bouncy.duration);
    const stop = () => clearTimeout(settle);

    if (!ribbon || !fill || prefersReducedMotion()) return stop;

    vibrate(8);

    playMotion({
      element: fill,
      keyframes: [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }],
      options: MotionSpring.bouncy,
    });

    playMotion({
      element: ribbon,
      keyframes: SWING_DEGREES.map((degrees) => ({
        transform: `rotate(${degrees}deg)`,
        easing: MotionCurve.inOut,
      })),
      options: { duration: MotionDuration.long, delay: SWING_DELAY },
    });

    return stop;
  });
</script>

<span class="trakt-ribbon-drop" bind:this={ribbon}>
  <BookmarkIcon state="missing" {size} />
  <span class="ribbon-fill" bind:this={fill}>
    <BookmarkIcon state="added" {size} />
  </span>
  <DelightGlow />
</span>

<style>
  .trakt-ribbon-drop {
    position: relative;
    display: inline-flex;
    transform-origin: 50% 0;
  }

  .ribbon-fill {
    position: absolute;
    inset: 0;
    display: inline-flex;
    transform-origin: 50% 0;
  }
</style>
