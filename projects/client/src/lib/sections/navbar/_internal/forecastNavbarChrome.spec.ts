import { describe, expect, it } from 'vitest';

import type { NavbarChrome } from '../models/NavbarChrome.ts';
import { forecastNavbarChrome } from './forecastNavbarChrome.ts';

const forecast = (to: string, learned = new Map<string, NavbarChrome>()) =>
  forecastNavbarChrome({
    from: '/home',
    to,
    learned,
    isAuthorized: true,
  });

describe('util: forecastNavbarChrome', () => {
  it('should not forecast while staying on the same route', () => {
    expect(
      forecastNavbarChrome({
        from: '/movies/[slug]',
        to: '/movies/[slug]',
        learned: new Map(),
        isAuthorized: true,
      }),
    ).toBeNull();
  });

  it('should not forecast when signed out', () => {
    expect(
      forecastNavbarChrome({
        from: '/home',
        to: '/movies/[slug]',
        learned: new Map(),
        isAuthorized: false,
      }),
    ).toBeNull();
  });

  it('should keep the toggle on the routes that declare it', () => {
    expect(forecast('/users/[user]/watchlist')).toEqual({
      isMinimal: false,
      hasToggle: true,
    });
  });

  it('should send the row away for summaries, docked calendars and VIP', () => {
    ['/movies/[slug]', '/shows/[slug]', '/calendar', '/vip'].forEach((to) =>
      expect(forecast(to)).toEqual({ isMinimal: true, hasToggle: false }),
    );
  });

  it('should keep the row without a toggle anywhere else', () => {
    ['/settings', '/discover/recommended', '/movies/[slug]/related'].forEach(
      (to) =>
        expect(forecast(to)).toEqual({ isMinimal: false, hasToggle: false }),
    );
  });

  it('should prefer what the route asked for last time', () => {
    const learned = new Map([
      ['/calendar', { isMinimal: false, hasToggle: false }],
    ]);

    expect(forecast('/calendar', learned)).toEqual({
      isMinimal: false,
      hasToggle: false,
    });
  });
});
