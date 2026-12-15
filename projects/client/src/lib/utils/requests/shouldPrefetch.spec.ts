import { describe, expect, it } from 'vitest';
import { shouldPrefetch } from './shouldPrefetch.ts';

const at = (path: string) => new URL(`https://app.trakt.tv${path}`);

describe('util: shouldPrefetch', () => {
  it('should prefetch for bots', () => {
    expect(shouldPrefetch({ isBot: true, url: at('/shows/silo') })).toBe(true);
  });

  it('should prefetch a link shared with the share button', () => {
    expect(
      shouldPrefetch({
        isBot: false,
        url: at('/shows/silo?share=Xk3mPq2Bf9aQ'),
      }),
    ).toBe(true);
  });

  it('should NOT prefetch a link copied from the address bar', () => {
    expect(
      shouldPrefetch({
        isBot: false,
        url: at('/shows/silo?share=Xk3mPq2Bf9aQ&via=url'),
      }),
    ).toBe(false);
  });

  it('should NOT prefetch a plain visit', () => {
    expect(shouldPrefetch({ isBot: false, url: at('/shows/silo') })).toBe(
      false,
    );
  });
});
