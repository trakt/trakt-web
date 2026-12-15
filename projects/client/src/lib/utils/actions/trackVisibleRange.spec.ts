import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { trackVisibleRange } from './trackVisibleRange.ts';
import type { VisibleRange } from './VisibleRange.ts';

const CARD_WIDTH = 200;

describe('action: trackVisibleRange', () => {
  const place = (element: HTMLElement, left: number, width: number) => {
    element.getBoundingClientRect = () =>
      ({ left, right: left + width }) as DOMRect;
    return element;
  };

  const createRail = ({
    width,
    gutter,
    count,
    scrolled = 0,
  }: {
    width: number;
    gutter: number;
    count: number;
    scrolled?: number;
  }) => {
    const rail = place(document.createElement('div'), 0, width);
    rail.style.paddingLeft = `${gutter}px`;
    rail.style.paddingRight = `${gutter}px`;

    rail.append(
      ...Array.from({ length: count }, (_, index) =>
        place(
          document.createElement('div'),
          gutter + index * CARD_WIDTH - scrolled,
          CARD_WIDTH,
        ),
      ),
    );

    return rail;
  };

  const measure = (rail: HTMLElement) => {
    const ranges: VisibleRange[] = [];
    rail.addEventListener('visiblerange', (event) =>
      ranges.push((event as CustomEvent<VisibleRange>).detail),
    );

    trackVisibleRange(rail).destroy?.();

    return ranges.at(0);
  };

  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should report the cards that fit between the gutters', () => {
    const rail = createRail({ width: 848, gutter: 24, count: 6 });

    expect(measure(rail)).toEqual({ first: 0, last: 3 });
  });

  it('should leave out cards that only fit inside a wide end gutter', () => {
    const rail = createRail({ width: 1400, gutter: 300, count: 6 });

    expect(measure(rail)).toEqual({ first: 0, last: 3 });
  });

  it('should leave out cards scrolled into a wide start gutter', () => {
    const rail = createRail({
      width: 1400,
      gutter: 300,
      count: 6,
      scrolled: CARD_WIDTH,
    });

    expect(measure(rail)).toEqual({ first: 1, last: 4 });
  });
});
