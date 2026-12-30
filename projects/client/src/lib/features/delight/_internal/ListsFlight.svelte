<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { onMount } from "svelte";
  import { MotionDuration } from "../MotionDuration.ts";
  import { playMotion } from "../playMotion.ts";
  import type { ListsFlightProps } from "./ListsFlightProps.ts";
  import { toFlightPath } from "./toFlightPath.ts";

  const TRAVEL_DURATION = 480;

  const { src, from, to, onland }: ListsFlightProps = $props();

  let poster = $state<HTMLElement>();

  onMount(() => {
    if (!poster) return;

    const flight = playMotion({
      element: poster,
      keyframes: toFlightPath({ from, to }),
      options: {
        duration: MotionDuration.short + TRAVEL_DURATION,
        fill: "both",
      },
    });
    flight.onfinish = onland;

    return () => flight.cancel();
  });
</script>

<div
  class="trakt-lists-flight"
  bind:this={poster}
  style:left="{from.x}px"
  style:top="{from.y}px"
>
  <CrossOriginImage {src} alt="" animate={false} loading="eager" />
</div>

<style>
  .trakt-lists-flight {
    position: absolute;
    width: var(--ni-60);
    --flight-height: calc(var(--ni-60) * 1.5);
    height: var(--flight-height);
    margin: calc(var(--flight-height) / -2) calc(var(--ni-60) / -2);
    overflow: hidden;
    border-radius: var(--border-radius-m);
    box-shadow: var(--shadow-raised);

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
</style>
