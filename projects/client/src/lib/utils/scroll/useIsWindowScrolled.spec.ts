import { afterEach, describe, expect, it } from 'vitest';
import { useIsWindowScrolled } from './useIsWindowScrolled.ts';

function scrollTo(y: number) {
  Object.defineProperty(globalThis.window, 'scrollY', {
    value: y,
    configurable: true,
  });
  globalThis.dispatchEvent(new Event('scroll'));
}

describe('util: useIsWindowScrolled', () => {
  afterEach(() => scrollTo(0));

  it('should emit only when the threshold is crossed', () => {
    const seen: boolean[] = [];
    const subscription = useIsWindowScrolled(40).subscribe((v) => seen.push(v));

    scrollTo(10);
    scrollTo(41);
    scrollTo(90);
    scrollTo(0);
    subscription.unsubscribe();

    expect(seen).toEqual([false, true, false]);
  });
});
