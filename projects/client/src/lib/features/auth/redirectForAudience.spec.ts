import { isRedirect } from '@sveltejs/kit';
import { describe, expect, it } from 'vitest';
import { redirectForAudience } from './redirectForAudience.ts';

const toUrl = (path: string) => new URL(path, 'https://app.trakt.tv');

const captureRedirect = (params: Parameters<typeof redirectForAudience>[0]) => {
  try {
    redirectForAudience(params);
    return null;
  } catch (error) {
    if (!isRedirect(error)) {
      throw error;
    }

    return { status: error.status, location: error.location };
  }
};

describe('util: redirectForAudience', () => {
  describe('for an authenticated page', () => {
    it('should send a viewer without a session to the landing page with a return path', () => {
      expect(
        captureRedirect({
          audience: 'authenticated',
          hasSession: false,
          url: toUrl('/today'),
        }),
      ).toEqual({ status: 307, location: '/?return_to=%2Ftoday' });
    });

    it('should carry the query string in the return path', () => {
      expect(
        captureRedirect({
          audience: 'authenticated',
          hasSession: false,
          url: toUrl('/home?mode=show'),
        }),
      ).toEqual({
        status: 307,
        location: '/?return_to=%2Fhome%3Fmode%3Dshow',
      });
    });

    it('should keep the ref next to the return path so og hand-offs still sign in', () => {
      expect(
        captureRedirect({
          audience: 'authenticated',
          hasSession: false,
          url: toUrl('/today?mode=show&ref=trakt-og-switch'),
        }),
      ).toEqual({
        status: 307,
        location: '/?return_to=%2Ftoday%3Fmode%3Dshow&ref=trakt-og-switch',
      });
    });

    it('should let a viewer with a session through', () => {
      expect(
        captureRedirect({
          audience: 'authenticated',
          hasSession: true,
          url: toUrl('/today'),
        }),
      ).toBeNull();
    });
  });

  describe('for a public page', () => {
    it('should send a viewer with a session to the dashboard', () => {
      expect(
        captureRedirect({
          audience: 'public',
          hasSession: true,
          url: toUrl('/'),
        }),
      ).toEqual({ status: 307, location: '/home' });
    });

    it('should preserve the query string', () => {
      expect(
        captureRedirect({
          audience: 'public',
          hasSession: true,
          url: toUrl('/?utm_source=newsletter'),
        }),
      ).toEqual({ status: 307, location: '/home?utm_source=newsletter' });
    });

    it('should send a viewer with a session to the return path', () => {
      expect(
        captureRedirect({
          audience: 'public',
          hasSession: true,
          url: toUrl('/?return_to=%2Fvip%3Fsource%3Dnavbar'),
        }),
      ).toEqual({ status: 307, location: '/vip?source=navbar' });
    });

    it('should ignore a return path on another origin', () => {
      expect(
        captureRedirect({
          audience: 'public',
          hasSession: true,
          url: toUrl('/?return_to=https%3A%2F%2Fevil.example'),
        }),
      ).toEqual({
        status: 307,
        location: '/home?return_to=https%3A%2F%2Fevil.example',
      });
    });

    it('should let a viewer without a session through', () => {
      expect(
        captureRedirect({
          audience: 'public',
          hasSession: false,
          url: toUrl('/'),
        }),
      ).toBeNull();
    });
  });
});
