import { time } from '$lib/utils/timing/time.ts';
import { tick } from 'svelte';
import type { StoryTapZone } from './StoryTapZone.ts';

const HOLD_THRESHOLD = time.seconds(0.3);

type TapProps = {
  zone: StoryTapZone;
  event: MouseEvent;
  move: () => void;
};

export function useStoryPress(getDialog: () => HTMLElement | undefined) {
  let isHeld = $state(false);
  let pressedAt = 0;
  let lastPressDuration = 0;
  let pointerType = '';

  const returnFocusAfterPointer = (event: MouseEvent) => {
    if (event.detail > 0) getDialog()?.focus({ preventScroll: true });
  };

  const keepKeyboardFocus = async (zone: StoryTapZone, event: MouseEvent) => {
    if (event.detail > 0) return;

    await tick();
    const zones = getDialog()?.querySelectorAll<HTMLElement>(
      `[data-zone="${zone}"]`,
    );
    [...(zones ?? [])].at(-1)?.focus();
  };

  const wasHeld = () => {
    const isHold = lastPressDuration > HOLD_THRESHOLD;
    lastPressDuration = 0;
    return isHold;
  };

  return {
    get isHeld() {
      return isHeld;
    },
    get pointerType() {
      return pointerType;
    },
    returnFocusAfterPointer,
    start: (event: PointerEvent) => {
      pointerType = event.pointerType;
      isHeld = true;
      pressedAt = Date.now();
    },
    end: () => {
      if (!isHeld) return;
      isHeld = false;
      lastPressDuration = Date.now() - pressedAt;
    },
    tap: ({ zone, event, move }: TapProps) => {
      returnFocusAfterPointer(event);
      if (!wasHeld()) move();
      keepKeyboardFocus(zone, event);
    },
  };
}
