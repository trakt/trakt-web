import { describe, expect, it, vi } from 'vitest';
import { createSwipeGesture } from './createSwipeGesture.svelte.ts';
import { SWIPE_COMMIT_DISTANCE } from './SWIPE_COMMIT_DISTANCE.ts';

function setup({ isLocked = false } = {}) {
  const options = {
    isLocked: () => isLocked,
    onStart: vi.fn(),
    onCommit: vi.fn(),
    onTap: vi.fn(),
  };
  const gesture = createSwipeGesture(options);
  const down = (x: number) =>
    gesture.onpointerdown({
      clientX: x,
      pointerId: 1,
      currentTarget: { setPointerCapture: vi.fn() },
    } as unknown as PointerEvent);
  const move = (x: number) =>
    gesture.onpointermove({ clientX: x } as PointerEvent);

  return { gesture, options, down, move };
}

describe('util: createSwipeGesture', () => {
  it('should commit right after dragging past the commit distance', () => {
    const { gesture, options, down, move } = setup();

    down(0);
    move(SWIPE_COMMIT_DISTANCE + 1);
    gesture.onpointerup();

    expect(options.onCommit).toHaveBeenCalledExactlyOnceWith('right');
    expect(options.onTap).not.toHaveBeenCalled();
  });

  it('should commit left after dragging the other way', () => {
    const { gesture, options, down, move } = setup();

    down(0);
    move(-SWIPE_COMMIT_DISTANCE - 1);
    gesture.onpointerup();

    expect(options.onCommit).toHaveBeenCalledExactlyOnceWith('left');
  });

  it('should keep the card where it was dropped when committing', () => {
    const { gesture, down, move } = setup();

    down(0);
    move(SWIPE_COMMIT_DISTANCE + 20);
    gesture.onpointerup();

    expect(gesture.dx).toBe(SWIPE_COMMIT_DISTANCE + 20);
  });

  it('should tap when the pointer barely moved', () => {
    const { gesture, options, down, move } = setup();

    down(10);
    move(13);
    gesture.onpointerup();

    expect(options.onTap).toHaveBeenCalledOnce();
    expect(options.onCommit).not.toHaveBeenCalled();
    expect(gesture.dx).toBe(0);
  });

  it('should snap back without a tap after a short drag', () => {
    const { gesture, options, down, move } = setup();

    down(0);
    move(SWIPE_COMMIT_DISTANCE - 10);
    gesture.onpointerup();

    expect(options.onTap).not.toHaveBeenCalled();
    expect(options.onCommit).not.toHaveBeenCalled();
    expect(gesture.dx).toBe(0);
  });

  it('should ignore the pointer while locked', () => {
    const { gesture, options, down, move } = setup({ isLocked: true });

    down(0);
    move(SWIPE_COMMIT_DISTANCE + 1);
    gesture.onpointerup();

    expect(options.onStart).not.toHaveBeenCalled();
    expect(options.onCommit).not.toHaveBeenCalled();
    expect(gesture.isDragging).toBe(false);
  });

  it('should report dragging only between press and release', () => {
    const { gesture, options, down } = setup();

    down(0);
    expect(gesture.isDragging).toBe(true);
    expect(options.onStart).toHaveBeenCalledOnce();

    gesture.onpointerup();
    expect(gesture.isDragging).toBe(false);
  });

  it('should reset the offset', () => {
    const { gesture, down, move } = setup();

    down(0);
    move(SWIPE_COMMIT_DISTANCE + 5);
    gesture.onpointerup();
    gesture.reset();

    expect(gesture.dx).toBe(0);
  });
});
