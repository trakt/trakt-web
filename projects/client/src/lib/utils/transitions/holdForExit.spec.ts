import { afterEach, describe, expect, it, vi } from 'vitest';

import { holdForExit } from './holdForExit.ts';

const node = {} as Element;

const stubReducedMotion = (matches: boolean) =>
  vi.stubGlobal('matchMedia', () => ({ matches }) as MediaQueryList);

describe('transition: holdForExit', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should hold the subtree without painting anything', () => {
    stubReducedMotion(false);

    const transition = holdForExit(node);

    expect(transition.duration).toBe(220);
    expect(transition.css()).toBe('');
  });

  it('should take a custom hold', () => {
    stubReducedMotion(false);

    expect(holdForExit(node, { duration: 400 }).duration).toBe(400);
  });

  it('should not hold under reduced motion', () => {
    stubReducedMotion(true);

    expect(holdForExit(node).duration).toBe(0);
  });
});
