<script lang="ts">
  import { onMount } from "svelte";
  import { isPagingKeyBlocked } from "./paging/isPagingKeyBlocked";
  import {
    nextYirStop,
    previousYirStop,
    yirPageStops,
  } from "./paging/yirPageStops";

  const { isActive = true }: { isActive?: boolean } = $props();

  const SECTIONS =
    ".trakt-yir-2026-hero, .trakt-yir-scene, .trakt-yir-chapter";

  const measureBar = () =>
    document.querySelector(".trakt-review-header")?.getBoundingClientRect()
      .bottom ?? 0;

  const readStops = () => {
    const scrollY = window.scrollY;
    const sections = Array.from(document.querySelectorAll(SECTIONS)).map(
      (element) => {
        const rect = element.getBoundingClientRect();
        return { top: rect.top + scrollY, height: rect.height };
      },
    );
    const viewportHeight = window.innerHeight;

    return yirPageStops({
      sections,
      viewportHeight,
      barHeight: Math.max(measureBar(), 0),
      maxScroll: document.documentElement.scrollHeight - viewportHeight,
    });
  };

  const SETTLE_FALLBACK_MS = 1000;

  let pendingTarget: number | null = null;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;
  let stopListening: (() => void) | undefined;

  const setSnap = (mode: "snap" | "paused") => {
    document.documentElement.dataset.yirPaging = mode;
  };

  const settle = () => {
    stopListening?.();
    stopListening = undefined;
    clearTimeout(settleTimer);
    pendingTarget = null;
    setSnap("snap");
  };

  const pauseUntilSettled = () => {
    stopListening?.();
    clearTimeout(settleTimer);
    setSnap("paused");
    window.addEventListener("scrollend", settle, { once: true });
    stopListening = () => window.removeEventListener("scrollend", settle);
    settleTimer = setTimeout(settle, SETTLE_FALLBACK_MS);
  };

  const targetFor = (event: KeyboardEvent) => {
    const stops = readStops();
    const scrollY = pendingTarget ?? window.scrollY;

    switch (event.key) {
      case "ArrowDown":
      case "PageDown":
        return event.shiftKey ? undefined : nextYirStop(stops, scrollY);
      case "ArrowUp":
      case "PageUp":
        return event.shiftKey ? undefined : previousYirStop(stops, scrollY);
      case " ":
        return event.shiftKey
          ? previousYirStop(stops, scrollY)
          : nextYirStop(stops, scrollY);
      case "Home":
        return event.shiftKey ? undefined : stops.at(0);
      case "End":
        return event.shiftKey ? undefined : stops.at(-1);
      default:
        return undefined;
    }
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (!isActive) return;
    if (isPagingKeyBlocked(event)) return;

    const top = targetFor(event);
    if (top === undefined) return;

    event.preventDefault();
    if (top === null) return;

    const isReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    pendingTarget = top;
    pauseUntilSettled();
    window.scrollTo({ top, behavior: isReduced ? "auto" : "smooth" });
  };

  onMount(() => {
    const root = document.documentElement;
    const header = document.querySelector(".trakt-review-header");

    const syncBar = () =>
      root.style.setProperty("--yir-paging-bar", `${measureBar()}px`);
    syncBar();

    const observer = new ResizeObserver(syncBar);
    if (header) observer.observe(header);

    setSnap("snap");
    window.addEventListener("keydown", onKeydown);

    return () => {
      window.removeEventListener("keydown", onKeydown);
      settle();
      observer.disconnect();
      delete root.dataset.yirPaging;
      root.style.removeProperty("--yir-paging-bar");
    };
  });
</script>

<style>
  @media (hover: hover) and (pointer: fine) and (min-width: 1024px) {
    :global(html[data-yir-paging="snap"]) {
      scroll-snap-type: y proximity;
    }
  }

  :global(
    html[data-yir-paging] :is(.trakt-yir-2026-hero, .trakt-yir-scene, .trakt-yir-chapter)
  ) {
    scroll-snap-align: start;
    scroll-margin-top: var(--yir-paging-bar, 0px);
  }

  /* Keyboard screens page one screen at a time: every scene fills exactly the
     room under the header and centres its content in it. The hero sits under
     the header, so it takes the whole screen. */
  @media (hover: hover) and (pointer: fine) and (min-width: 1024px) and (min-height: 600px) {
    :global(html[data-yir-paging] :is(.trakt-yir-2026-hero, .trakt-yir-scene)) {
      display: flex;
      flex-direction: column;
      justify-content: center;
      box-sizing: border-box;
    }

    :global(html[data-yir-paging] :is(.trakt-yir-2026-hero, .trakt-yir-scene) > *) {
      inline-size: 100%;
    }

    :global(html[data-yir-paging] .trakt-yir-scene) {
      min-block-size: calc(100svh - var(--yir-paging-bar, 0px));
      padding-block: clamp(var(--ni-24), 5svh, var(--ni-72));
    }

    :global(html[data-yir-paging] .trakt-yir-2026-hero) {
      min-block-size: 100svh;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :global(html[data-yir-paging="snap"]) {
      scroll-snap-type: none;
    }
  }
</style>
