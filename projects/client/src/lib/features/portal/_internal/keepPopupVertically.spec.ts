import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keepPopupVertically } from './keepPopupVertically.ts';

function getDomRect({ top, height }: { top: number; height: number }): DOMRect {
  return {
    x: 0,
    y: top,
    top,
    left: 0,
    right: 100,
    bottom: top + height,
    width: 100,
    height,
    toJSON: () => {},
  };
}

describe('util: keepPopupVertically', () => {
  let node: HTMLDivElement;

  const run = ({
    popupTop,
    popupHeight,
    targetTop,
    position = 'left' as const,
  }: {
    popupTop: number;
    popupHeight: number;
    targetTop: number;
    position?: 'left' | 'right' | 'top' | 'bottom';
  }) => {
    vi.spyOn(node, 'getBoundingClientRect').mockReturnValue(
      getDomRect({ top: popupTop, height: popupHeight }),
    );

    keepPopupVertically({
      node,
      targetRect: getDomRect({ top: targetTop, height: 40 }),
      position,
      viewportTop: 1000,
    });
  };

  beforeEach(() => {
    node = document.createElement('div');
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(
      800,
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should leave a popup that fits untouched', () => {
    run({ popupTop: 100, popupHeight: 200, targetTop: 100 });

    expect(node).not.toHaveAttribute('data-popup-vertical');
    expect(node.style.top).toBe('');
  });

  it('should open upward when it overflows the bottom and there is room above', () => {
    run({ popupTop: 700, popupHeight: 300, targetTop: 700 });

    expect(node).toHaveAttribute('data-popup-vertical', 'up');
    expect(node.style.top).toBe(`${1000 + 740 - 300}px`);
  });

  it('should clamp and scroll when neither side fits', () => {
    run({ popupTop: 100, popupHeight: 900, targetTop: 100 });

    expect(node).toHaveAttribute('data-popup-vertical', 'clamped');
    expect(node.style.maxHeight).toBe('784px');
    expect(node.style.overflowY).toBe('auto');
    expect(node.style.top).toBe('1008px');
  });

  it('should clear a previous flip once the popup fits again', () => {
    run({ popupTop: 700, popupHeight: 300, targetTop: 700 });
    run({ popupTop: 100, popupHeight: 300, targetTop: 100 });

    expect(node).not.toHaveAttribute('data-popup-vertical');
  });

  it('should ignore vertical placements', () => {
    run({ popupTop: 700, popupHeight: 300, targetTop: 700, position: 'top' });

    expect(node).not.toHaveAttribute('data-popup-vertical');
  });
});
