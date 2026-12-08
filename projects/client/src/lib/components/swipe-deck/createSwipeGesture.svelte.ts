import { SWIPE_COMMIT_DISTANCE } from './SWIPE_COMMIT_DISTANCE.ts';
import type { SwipeDirection } from './SwipeDirection.ts';

const TAP_TOLERANCE = 6;

type SwipeGestureOptions = {
  isLocked: () => boolean;
  onStart: () => void;
  onCommit: (direction: SwipeDirection) => void;
  onTap: () => void;
};

export function createSwipeGesture({
  isLocked,
  onStart,
  onCommit,
  onTap,
}: SwipeGestureOptions) {
  let dx = $state(0);
  let dragStart = $state<number | null>(null);
  let hasMoved = false;

  const onpointerdown = (event: PointerEvent) => {
    if (isLocked()) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    onStart();
    dragStart = event.clientX;
    hasMoved = false;
  };

  const onpointermove = (event: PointerEvent) => {
    if (dragStart == null) return;
    dx = event.clientX - dragStart;
    hasMoved = hasMoved || Math.abs(dx) > TAP_TOLERANCE;
  };

  const onpointerup = () => {
    if (dragStart == null) return;
    dragStart = null;

    if (dx > SWIPE_COMMIT_DISTANCE) return onCommit('right');
    if (dx < -SWIPE_COMMIT_DISTANCE) return onCommit('left');
    if (!hasMoved) onTap();
    dx = 0;
  };

  return {
    get dx() {
      return dx;
    },
    get isDragging() {
      return dragStart != null;
    },
    reset: () => {
      dx = 0;
    },
    onpointerdown,
    onpointermove,
    onpointerup,
  };
}
