import { isRedirect } from '@sveltejs/kit';
import { describe, expect, it } from 'vitest';
import { redirectSignedOutOwnReview } from './redirectSignedOutOwnReview.ts';

const toUrl = (path: string) => new URL(path, 'https://app.trakt.tv');

const captureRedirect = (
  params: Parameters<typeof redirectSignedOutOwnReview>[0],
) => {
  try {
    redirectSignedOutOwnReview(params);
    return null;
  } catch (error) {
    if (!isRedirect(error)) {
      throw error;
    }

    return { status: error.status, location: error.location };
  }
};

describe('util: redirectSignedOutOwnReview', () => {
  it('should send a signed out viewer of their own review to the landing page with a return path', () => {
    expect(
      captureRedirect({
        user: 'me',
        hasSession: false,
        url: toUrl('/users/me/year/2026'),
      }),
    ).toEqual({
      status: 307,
      location: '/?return_to=%2Fusers%2Fme%2Fyear%2F2026',
    });
  });

  it('should leave a signed in viewer on the page', () => {
    expect(
      captureRedirect({
        user: 'me',
        hasSession: true,
        url: toUrl('/users/me/year/2026'),
      }),
    ).toBeNull();
  });

  it('should leave someone else’s review public', () => {
    expect(
      captureRedirect({
        user: 'sean',
        hasSession: false,
        url: toUrl('/users/sean/year/2026'),
      }),
    ).toBeNull();
  });

  it('should leave a webview with a token on the page', () => {
    expect(
      captureRedirect({
        user: 'me',
        hasSession: false,
        url: toUrl('/users/me/mir/2026/11?slurm=token'),
      }),
    ).toBeNull();
  });
});
