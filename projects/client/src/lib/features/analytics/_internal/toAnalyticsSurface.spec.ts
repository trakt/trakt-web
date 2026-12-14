import { describe, expect, it } from 'vitest';
import { toAnalyticsSurface } from './toAnalyticsSurface.ts';

describe('util: toAnalyticsSurface', () => {
  it.each([
    { isLargeScreen: false, isInstalled: false, surface: 'mobile' },
    { isLargeScreen: false, isInstalled: true, surface: 'mobile-pwa' },
    { isLargeScreen: true, isInstalled: false, surface: 'large' },
    { isLargeScreen: true, isInstalled: true, surface: 'large-pwa' },
  ])('should return $surface', ({ surface, ...props }) => {
    expect(toAnalyticsSurface(props)).toBe(surface);
  });
});
