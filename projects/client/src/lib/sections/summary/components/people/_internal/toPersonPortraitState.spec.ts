import { describe, expect, it } from 'vitest';
import type { PersonPortrait } from './PersonPortrait.ts';
import { toPersonPortraitState } from './toPersonPortraitState.ts';

const portrait: PersonPortrait = { url: 'u', character: 'C', title: 'T' };

describe('util: toPersonPortraitState', () => {
  it('should hold while a context is resolving', () => {
    expect(
      toPersonPortraitState({
        hasContext: true,
        portrait: undefined,
        isTimedOut: false,
      }),
    ).toEqual({ status: 'pending' });
  });

  it('should never hold without a context', () => {
    expect(
      toPersonPortraitState({
        hasContext: false,
        portrait: undefined,
        isTimedOut: false,
      }),
    ).toEqual({ status: 'none' });
  });

  it('should give up when nothing loaded', () => {
    expect(
      toPersonPortraitState({
        hasContext: true,
        portrait: null,
        isTimedOut: false,
      }),
    ).toEqual({ status: 'none' });
  });

  it('should give up after the timeout', () => {
    expect(
      toPersonPortraitState({
        hasContext: true,
        portrait: undefined,
        isTimedOut: true,
      }),
    ).toEqual({ status: 'none' });
  });

  it('should be ready once the portrait is in, even late', () => {
    expect(
      toPersonPortraitState({ hasContext: true, portrait, isTimedOut: true }),
    ).toEqual({ status: 'ready', portrait });
  });
});
