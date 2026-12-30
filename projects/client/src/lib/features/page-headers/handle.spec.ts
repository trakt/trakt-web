import type { RequestEvent } from '@sveltejs/kit';
import { describe, expect, it } from 'vitest';
import { handle } from './handle.ts';

const respond = (response: Response) =>
  handle({ event: {} as RequestEvent, resolve: () => response });

const htmlResponse = (headers: Record<string, string> = {}) =>
  new Response('<!doctype html>', {
    headers: { 'content-type': 'text/html', ...headers },
  });

describe('handle: page headers', () => {
  it('should limit which sites can frame a page', async () => {
    const { headers } = await respond(htmlResponse());

    expect(headers.get('content-security-policy')).toContain(
      "frame-ancestors 'self' https://trakt.tv https://*.trakt.tv",
    );
  });

  it('should set the default headers on every response', async () => {
    const { headers } = await respond(new Response('{}'));

    expect(headers.get('x-content-type-options')).toBe('nosniff');
    expect(headers.get('content-security-policy')).toBeNull();
  });

  it('should keep a stricter referrer policy', async () => {
    const { headers } = await respond(
      htmlResponse({ 'referrer-policy': 'strict-origin' }),
    );

    expect(headers.get('referrer-policy')).toBe('strict-origin');
  });

  it('should keep the status, cookies and body', async () => {
    const response = await respond(
      new Response('gone', { status: 404, headers: { 'set-cookie': 'a=1' } }),
    );

    expect(response.status).toBe(404);
    expect(response.headers.getSetCookie()).toEqual(['a=1']);
    expect(await response.text()).toBe('gone');
  });
});
