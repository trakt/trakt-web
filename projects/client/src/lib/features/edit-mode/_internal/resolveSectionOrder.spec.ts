import { describe, expect, it } from 'vitest';
import { resolveSectionOrder } from './resolveSectionOrder.ts';

const defaults = ['up-next', 'start-watching', 'streak', 'upcoming'];

describe('util: resolveSectionOrder', () => {
  it('should return the defaults when nothing is stored', () => {
    expect(resolveSectionOrder({ stored: [], defaults })).toEqual(defaults);
  });

  it('should keep the stored order', () => {
    const stored = ['upcoming', 'streak', 'start-watching', 'up-next'];

    expect(resolveSectionOrder({ stored, defaults })).toEqual(stored);
  });

  it('should drop ids the page no longer has', () => {
    expect(
      resolveSectionOrder({
        stored: ['retired', 'upcoming', 'up-next', 'streak', 'start-watching'],
        defaults,
      }),
    ).toEqual(['upcoming', 'up-next', 'streak', 'start-watching']);
  });

  it('should append new sections in their default order', () => {
    expect(
      resolveSectionOrder({ stored: ['upcoming', 'up-next'], defaults }),
    ).toEqual(['upcoming', 'up-next', 'start-watching', 'streak']);
  });

  it('should remove duplicate ids', () => {
    expect(
      resolveSectionOrder({
        stored: ['streak', 'streak', 'up-next'],
        defaults,
      }),
    ).toEqual(['streak', 'up-next', 'start-watching', 'upcoming']);
  });
});
