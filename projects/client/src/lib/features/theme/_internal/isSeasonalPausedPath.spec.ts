import { describe, expect, it } from 'vitest';
import { isSeasonalPausedPath } from './isSeasonalPausedPath.ts';

describe('util: isSeasonalPausedPath', () => {
  it.each(['/users/sean/year/2026', '/users/me/year/all', '/users/sean/yir'])(
    'should pause on the year in review at %s',
    (pathname) => {
      expect(isSeasonalPausedPath(pathname)).toBe(true);
    },
  );

  it.each(['/', '/users/sean', '/users/sean/mir/2026/11', '/users/yir-fan'])(
    'should keep the season at %s',
    (pathname) => {
      expect(isSeasonalPausedPath(pathname)).toBe(false);
    },
  );
});
