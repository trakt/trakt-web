<script lang="ts">
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { time } from "$lib/utils/timing/time";
  import { isNewWheelGesture } from "../reel/isNewWheelGesture";
  import { nextReelStop } from "../reel/nextReelStop";
  import { scenePageStops } from "./scenePageStops";

  const SCENES = ".trakt-yir-2026-hero, .trakt-yir-scene";
  const HEADER = ".trakt-review-header";
  const OVERLAYS = "dialog[open], .trakt-drawer";
  const FIELDS = "input, textarea, select, [contenteditable]";
  const PENDING_STOP = time.seconds(1);

  const isMouse = useMedia(WellKnownMediaQuery.mouse);
  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  let pendingStop: { top: number; at: number } | null = null;
  let lastWheel = { at: 0, delta: 0 };
  let lastPageAt = 0;

  const toScene = (scene: HTMLElement) => {
    const style = getComputedStyle(scene);

    return {
      top: scene.getBoundingClientRect().top + globalThis.scrollY,
      height: scene.offsetHeight,
      padStart: parseFloat(style.paddingBlockStart),
      padEnd: parseFloat(style.paddingBlockEnd),
    };
  };

  const readStops = () => {
    const scenes = Array.from(document.querySelectorAll<HTMLElement>(SCENES));
    const header = document.querySelector<HTMLElement>(HEADER);

    return scenePageStops({
      scenes: scenes.map(toScene),
      viewport: globalThis.innerHeight,
      header: header?.offsetHeight ?? 0,
      scrollable:
        document.documentElement.scrollHeight - globalThis.innerHeight,
    });
  };

  const page = (isForward: boolean) => {
    const now = performance.now();
    const from =
      pendingStop && now - pendingStop.at < PENDING_STOP
        ? pendingStop.top
        : globalThis.scrollY;
    const next = nextReelStop({ stops: readStops(), from, isForward });
    if (next === null) return false;

    pendingStop = { top: next, at: now };
    globalThis.scrollTo({
      top: next,
      behavior: $isReducedMotion ? "auto" : "smooth",
    });
    return true;
  };

  const isOverlayOpen = () => document.querySelector(OVERLAYS) !== null;

  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey || isOverlayOpen()) return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

    event.preventDefault();
    const now = performance.now();
    const isNew = isNewWheelGesture({
      gap: now - lastWheel.at,
      sincePage: now - lastPageAt,
      delta: event.deltaY,
      previousDelta: lastWheel.delta,
    });
    lastWheel = { at: now, delta: event.deltaY };

    if (isNew && page(event.deltaY > 0)) lastPageAt = now;
  };

  const KEY_DIRECTIONS: Readonly<Record<string, boolean>> = {
    ArrowDown: true,
    PageDown: true,
    ArrowUp: false,
    PageUp: false,
  };

  const toDirection = (event: KeyboardEvent) => {
    if (event.key === " ") return !event.shiftKey;
    if (event.shiftKey) return undefined;

    return KEY_DIRECTIONS[event.key];
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isOverlayOpen()) return;
    if (event.target instanceof Element && event.target.closest(FIELDS)) return;
    if (event.key === " " && event.target !== document.body) return;

    const isForward = toDirection(event);
    if (isForward === undefined) return;
    if (page(isForward)) event.preventDefault();
  };

  $effect(() => {
    if (!$isMouse) return;

    globalThis.addEventListener("wheel", onWheel, { passive: false });
    globalThis.addEventListener("keydown", onKeydown);

    return () => {
      globalThis.removeEventListener("wheel", onWheel);
      globalThis.removeEventListener("keydown", onKeydown);
    };
  });
</script>
