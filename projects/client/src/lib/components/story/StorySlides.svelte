<script lang="ts">
  import type { SwipeDirection } from "$lib/components/gestures/models/SwipeDirection.ts";
  import SwipeX from "$lib/components/gestures/SwipeX.svelte";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia.ts";
  import { cubicOut } from "svelte/easing";
  import { fly } from "svelte/transition";
  import { STORY_TRANSITION } from "./STORY_TRANSITION.ts";
  import type { StorySlidesProps } from "./StorySlidesProps.ts";

  const SWIPE_DRAG_CAP = 0.25;
  const SWIPE_DIRECTIONS: SwipeDirection[] = ["left", "right"];

  const { slideKey, direction, onSwipe, children }:
    & StorySlidesProps
    & ChildrenProps = $props();

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);
  const isTouch = useMedia(WellKnownMediaQuery.touch);

  let swipeOffset = $state(0);

  const isRtl = () => document.dir === "rtl";

  const slideAway = (
    _node: Element,
    { from, to, duration }: { from: number; to: string; duration: number },
  ) => ({
    duration,
    easing: cubicOut,
    css: (t: number, u: number) =>
      `transform: translateX(calc(${from}px + ${to} * ${u})); opacity: ${t}`,
  });

  const slideSign = $derived(direction * (isRtl() ? -1 : 1));
  const duration = $derived($isReducedMotion ? 0 : STORY_TRANSITION);
  const slideIn = $derived({ x: `${slideSign * 33}%`, duration });
  const slideOut = $derived({
    from: swipeOffset,
    to: `${-slideSign * 33}%`,
    duration,
  });

  const swipe = ({ direction }: { direction: SwipeDirection | "inactive" }) => {
    const isTowardsStart = (direction === "right") !== isRtl();
    if (!onSwipe(isTowardsStart ? -1 : 1)) return;

    const sign = direction === "right" ? 1 : -1;
    swipeOffset = sign * window.innerWidth * SWIPE_DRAG_CAP;
  };

  const leave = ({ currentTarget }: { currentTarget: HTMLElement }) => {
    if (currentTarget.contains(document.activeElement)) {
      currentTarget.closest("dialog")?.focus({ preventScroll: true });
    }
    currentTarget.inert = true;
  };
</script>

{#snippet slides()}
  {#key slideKey}
    <div
      class="story-slide"
      in:fly={slideIn}
      out:slideAway={slideOut}
      onoutrostart={leave}
      onoutroend={() => (swipeOffset = 0)}
    >
      {@render children()}
    </div>
  {/key}
{/snippet}

<div class="trakt-story-slides" class:is-swipe-release={swipeOffset !== 0}>
  {#if $isTouch}
    <SwipeX
      classList="story-slides-track"
      directions={SWIPE_DIRECTIONS}
      onSwipe={swipe}
    >
      {#snippet indicator()}{/snippet}
      {@render slides()}
    </SwipeX>
  {:else}
    <div class="story-slides-track">
      {@render slides()}
    </div>
  {/if}
</div>

<style>
  .trakt-story-slides {
    position: relative;

    display: flex;
    flex-direction: column;
    flex-grow: 1;
    min-height: 0;

    :global(.story-slides-track) {
      display: grid;
      grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      flex-grow: 1;
      min-height: 0;
    }

    &.is-swipe-release :global(.story-slides-track) {
      transition: none;
    }
  }

  .story-slide {
    grid-area: 1 / 1;

    display: flex;
    flex-direction: column;
    min-height: 0;
  }
</style>
