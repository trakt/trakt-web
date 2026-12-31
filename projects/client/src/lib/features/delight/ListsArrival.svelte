<script lang="ts">
  import { onMount } from "svelte";
  import { listsArrivals } from "./listsArrivals.ts";
  import { MotionCurve } from "./MotionCurve.ts";
  import { MotionDuration } from "./MotionDuration.ts";
  import { MotionSpring } from "./MotionSpring.ts";
  import { squash } from "./squash.ts";
  import { vibrate } from "./vibrate.ts";

  const BADGE_DURATION = 1600;

  const { children }: ChildrenProps = $props();

  let root = $state<HTMLElement>();
  let arrival = $state(0);
  let isBadgeVisible = $state(false);

  onMount(() => {
    const badge = { timer: 0 };

    const subscription = listsArrivals.subscribe(() => {
      squash({ element: root, depth: 0.86, spring: "bouncy" });
      vibrate(10);

      arrival += 1;
      isBadgeVisible = true;
      globalThis.clearTimeout(badge.timer);
      badge.timer = globalThis.window.setTimeout(
        () => (isBadgeVisible = false),
        BADGE_DURATION,
      );
    });

    return () => {
      globalThis.clearTimeout(badge.timer);
      subscription.unsubscribe();
    };
  });
</script>

<span
  class="trakt-lists-arrival"
  data-delight-anchor="lists"
  bind:this={root}
  style:--badge-enter-easing={MotionSpring.bouncy.easing}
  style:--badge-enter-duration="{MotionSpring.bouncy.duration}ms"
  style:--badge-exit-easing={MotionCurve.in}
  style:--badge-exit-duration="{MotionDuration.micro}ms"
>
  {@render children()}

  {#if arrival > 0}
    {#key arrival}
      <bdi
        class="arrival-badge"
        class:is-leaving={!isBadgeVisible}
        aria-hidden="true"
        dir="ltr"
      >
        +1
      </bdi>
    {/key}
  {/if}
</span>

<style>
  .trakt-lists-arrival {
    position: relative;
    display: inline-flex;
  }

  .arrival-badge {
    position: absolute;
    inset-block-end: 70%;
    inset-inline-start: 60%;

    padding: var(--ni-2) var(--ni-6);
    border-radius: var(--border-radius-m);

    background-color: var(--color-background-purple);
    color: var(--shade-10);

    font-size: var(--ni-12);
    font-weight: 700;
    line-height: 1.2;

    pointer-events: none;
    animation: badge-enter var(--badge-enter-duration) var(--badge-enter-easing)
      both;

    &.is-leaving {
      animation: badge-leave var(--badge-exit-duration) var(--badge-exit-easing)
        both;
    }

    @media (prefers-reduced-motion: reduce) {
      animation: none;

      &.is-leaving {
        display: none;
      }
    }
  }

  @keyframes badge-enter {
    from {
      transform: scale(0);
    }
  }

  @keyframes badge-leave {
    to {
      opacity: 0;
      transform: scale(0.6);
    }
  }
</style>
