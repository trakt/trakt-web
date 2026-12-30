import { time } from '$lib/utils/timing/time.ts';
import { describe, expect, it } from 'vitest';
import { canReloadForStaleDeploy } from './canReloadForStaleDeploy.ts';

const now = new Date('2026-12-30T15:00:00Z').getTime();

describe('util: canReloadForStaleDeploy', () => {
  it('should reload when the tab has not reloaded yet', () => {
    expect(canReloadForStaleDeploy({ lastReloadAt: null, now })).toBe(true);
  });

  it('should not reload again right after a reload', () => {
    const lastReloadAt = String(now - time.seconds(5));

    expect(canReloadForStaleDeploy({ lastReloadAt, now })).toBe(false);
  });

  it('should reload again for a later deploy in the same tab', () => {
    const lastReloadAt = String(now - time.minutes(1));

    expect(canReloadForStaleDeploy({ lastReloadAt, now })).toBe(true);
  });

  it('should reload when the tab holds the flag of an older version', () => {
    expect(canReloadForStaleDeploy({ lastReloadAt: '1', now })).toBe(true);
  });
});
