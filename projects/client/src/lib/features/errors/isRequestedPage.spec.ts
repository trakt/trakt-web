import { describe, expect, it } from 'vitest';
import { isRequestedPage } from './isRequestedPage.ts';

const current = 'http://localhost/people/bryan-cranston';
const target = new URL('http://localhost/shows/malcolm-in-the-middle');

describe('util: isRequestedPage', () => {
  it('should be true for the page being navigated to', () => {
    const navigatingTo = new URL(target);

    expect(isRequestedPage({ target, current, navigatingTo })).toBe(true);
  });

  it('should be true for the current page', () => {
    expect(
      isRequestedPage({
        target: new URL(current),
        current,
        navigatingTo: null,
      }),
    ).toBe(true);
  });

  it('should be false for a preloaded page', () => {
    expect(isRequestedPage({ target, current, navigatingTo: null })).toBe(
      false,
    );
  });

  it('should be false once another page is being navigated to', () => {
    const navigatingTo = new URL('http://localhost/movies/heretic-2024');

    expect(isRequestedPage({ target, current, navigatingTo })).toBe(false);
  });
});
