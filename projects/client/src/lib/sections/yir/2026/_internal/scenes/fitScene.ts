import { WellKnownMediaQuery } from '$lib/stores/css/useMedia.ts';
import type { ActionReturn } from 'svelte/action';

const FIT_PROPERTY = '--yir-fit';
const WIDTH_PROPERTY = '--yir-fit-width';
const SMALLEST_FIT = 0.6;
const PASSES = 6;

type Range = Readonly<{ fits: number; overflows: number }>;
type Settled = Readonly<{ height: number; width: number; room: number }>;

export function fitScene(
  scene: HTMLElement,
  enabled: boolean,
): ActionReturn<boolean> {
  const inner = scene.firstElementChild;
  const mouse = globalThis.matchMedia(WellKnownMediaQuery.mouse);
  let settled: Settled | null = null;

  const measure = (scale: number, isWide = true) => {
    scene.style.setProperty(FIT_PROPERTY, String(scale));
    scene.style.setProperty(WIDTH_PROPERTY, String(isWide ? scale : 1));
    return inner?.getBoundingClientRect().height ?? 0;
  };

  const readRoom = () => {
    const style = getComputedStyle(scene);

    return (
      globalThis.innerHeight -
      parseFloat(style.paddingBlockStart) -
      parseFloat(style.paddingBlockEnd)
    );
  };

  const readState = (room: number): Settled => {
    const rect = inner?.getBoundingClientRect();

    return { height: rect?.height ?? 0, width: rect?.width ?? 0, room };
  };

  const isSettled = (state: Settled) =>
    settled?.height === state.height &&
    settled.width === state.width &&
    settled.room === state.room;

  const solve = (room: number, isWide: boolean) => {
    if (measure(SMALLEST_FIT, isWide) > room) return null;

    return Array.from({ length: PASSES }).reduce<Range>(
      ({ fits, overflows }) => {
        const middle = (fits + overflows) / 2;

        return measure(middle, isWide) <= room
          ? { fits: middle, overflows }
          : { fits, overflows: middle };
      },
      { fits: SMALLEST_FIT, overflows: 1 },
    ).fits;
  };

  const applyFit = (room: number) => {
    if (measure(1) <= room) return;

    const wide = solve(room, true) ?? 0;
    const narrow = solve(room, false) ?? 0;
    const best = Math.max(wide, narrow, SMALLEST_FIT);

    measure(best, wide >= narrow);
  };

  const fit = () => {
    if (!mouse.matches) {
      scene.style.removeProperty(FIT_PROPERTY);
      scene.style.removeProperty(WIDTH_PROPERTY);
      settled = null;
      return;
    }

    const room = readRoom();
    const state = readState(room);
    if (state.height === 0 || isSettled(state)) return;

    applyFit(room);
    settled = readState(room);
  };

  const observer = new ResizeObserver(fit);

  const engage = () => {
    if (inner) observer.observe(inner);
    globalThis.addEventListener('resize', fit);
    mouse.addEventListener('change', fit);
    fit();
  };

  const release = () => {
    observer.disconnect();
    globalThis.removeEventListener('resize', fit);
    mouse.removeEventListener('change', fit);
    scene.style.removeProperty(FIT_PROPERTY);
    scene.style.removeProperty(WIDTH_PROPERTY);
    settled = null;
  };

  if (enabled) engage();

  return {
    update(isEnabled) {
      if (isEnabled === enabled) return;
      enabled = isEnabled;
      if (enabled) engage();
      else release();
    },
    destroy() {
      if (enabled) release();
    },
  };
}
