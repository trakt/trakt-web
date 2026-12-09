import { circIn, quintOut } from 'svelte/easing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { navbarSurfaceTransition } from './navbarSurfaceTransition.ts';

const toNode = (row: Element | null = null) =>
  ({
    getBoundingClientRect: () => ({ bottom: 56 }),
    closest: () => row,
  }) as unknown as Element;

const node = toNode();

const stubRowTransform = (transform: string) =>
  vi.stubGlobal(
    'getComputedStyle',
    () => ({ transform }) as CSSStyleDeclaration,
  );

const stubReducedMotion = (matches: boolean) =>
  vi.stubGlobal('matchMedia', () => ({ matches }) as MediaQueryList);

describe('transition: navbarSurfaceTransition', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should arrive from just past the top edge and settle in place', () => {
    stubReducedMotion(false);

    const transition = navbarSurfaceTransition(node);

    expect(transition.duration).toBe(240);
    expect(transition.easing).toBe(quintOut);
    expect(transition.css?.(0, 1)).toBe(
      'opacity: 0; transform: translateY(-56px);',
    );
    expect(transition.css?.(1, 0)).toBe(
      'opacity: 1; transform: translateY(0px);',
    );
  });

  it('should leave faster, accelerating away', () => {
    stubReducedMotion(false);

    const transition = navbarSurfaceTransition(node, { isLeaving: true });

    expect(transition.duration).toBe(180);
    expect(transition.easing).toBe(circIn);
  });

  it('should ride the row while the row itself is sliding in', () => {
    stubReducedMotion(false);
    stubRowTransform('matrix(1, 0, 0, 1, 0, -72)');

    expect(navbarSurfaceTransition(toNode({} as Element)).duration).toBe(0);
  });

  it('should travel on its own once the row is at rest', () => {
    stubReducedMotion(false);
    stubRowTransform('none');

    expect(navbarSurfaceTransition(toNode({} as Element)).duration).toBe(240);
  });

  it('should not travel under reduced motion', () => {
    stubReducedMotion(true);

    expect(navbarSurfaceTransition(node).duration).toBe(0);
  });
});
