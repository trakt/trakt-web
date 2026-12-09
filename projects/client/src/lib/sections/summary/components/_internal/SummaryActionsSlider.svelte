<script lang="ts">
  import DropdownGroup from "$lib/components/dropdown/DropdownGroup.svelte";
  import {
    clickOutside,
    type ClickOutsideEventDetail,
  } from "$lib/utils/actions/clickOutside";
  import { fade, slide } from "svelte/transition";
  import {
    type SliderDirection,
    toSliderDirection,
  } from "./toSliderDirection.ts";

  const {
    children,
    isOpen,
    onOpenChange,
    transitionDuration,
  }: ChildrenProps & {
    isOpen: boolean;
    onOpenChange: (value: boolean) => void;
    transitionDuration: number;
  } = $props();

  const halfDuration = $derived(transitionDuration / 2);

  const EDGE_GAP = 8;

  let direction = $state<SliderDirection>("down");

  function placeSlider(node: HTMLElement) {
    direction = "down";

    const frame = requestAnimationFrame(() => {
      const bar = node.closest(".trakt-summary-actions-bar");
      if (!bar) return;

      const { top, bottom } = bar.getBoundingClientRect();
      direction = toSliderDirection({
        height: node.scrollHeight,
        roomAbove: top - EDGE_GAP,
        roomBelow: document.documentElement.clientHeight - bottom - EDGE_GAP,
      });
    });

    return { destroy: () => cancelAnimationFrame(frame) };
  }

  const closeUnlessScroll = (event: CustomEvent<ClickOutsideEventDetail>) => {
    if (event.detail?.source === "scroll") return;
    onOpenChange(false);
  };
</script>

{#if isOpen}
  <div class="trakt-summary-actions-underlay"></div>

  <div
    class="trakt-summary-actions-slider"
    data-direction={direction}
    in:slide={{ duration: transitionDuration, delay: halfDuration }}
    out:slide={{ duration: transitionDuration }}
    use:clickOutside
    use:placeSlider
    onclickoutside={closeUnlessScroll}
  >
    <div
      class="trakt-summary-actions"
      in:fade={{ duration: transitionDuration, delay: halfDuration }}
      out:fade={{ duration: transitionDuration }}
    >
      <DropdownGroup style="menu">
        {@render children()}
      </DropdownGroup>
    </div>
  </div>
{/if}

<style>
  .trakt-summary-actions-underlay {
    position: fixed;
    top: 0;
    inset-inline-start: 0;
    width: 100vw;
    height: 100vh;

    z-index: calc(var(--layer-menu) - 1);
  }

  .trakt-summary-actions-slider {
    z-index: var(--layer-menu);

    position: absolute;
    top: 100%;
    width: 100%;
    inset-inline-start: 0;

    box-shadow: var(--shadow-raised);
    clip-path: inset(0 -100vmax -100vmax -100vmax);

    background: var(--color-actions-bar-background);
    border-end-start-radius: var(--border-radius-l);
    border-end-end-radius: var(--border-radius-l);

    padding: var(--ni-12);
    box-sizing: border-box;

    &[data-direction="up"] {
      top: auto;
      bottom: 100%;

      clip-path: inset(-100vmax -100vmax 0 -100vmax);

      border-start-start-radius: var(--border-radius-l);
      border-start-end-radius: var(--border-radius-l);
      border-end-start-radius: 0;
      border-end-end-radius: 0;
    }
  }
</style>
