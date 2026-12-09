import type { RequestEvent } from '@sveltejs/kit';
import { describe, expect, it } from 'vitest';
import { POST } from '../+server.ts';

function toEvent({
  oidcAuth,
  headers = {},
}: {
  oidcAuth: unknown;
  headers?: Record<string, string>;
}) {
  return {
    request: new Request('http://localhost/api/shareable-image/history', {
      method: 'POST',
      headers,
      body: '{}',
    }),
    fetch,
    platform: undefined,
    locals: { oidcAuth },
  } as unknown as RequestEvent;
}

describe('route: POST /api/shareable-image/history', () => {
  it('should answer 401 without a signed-in session', async () => {
    const response = await POST(
      toEvent({ oidcAuth: { token: null, expiresAt: null } }),
    );

    expect(response.status).toBe(401);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });

  it('should answer 413 when the declared body is too large', async () => {
    const response = await POST(
      toEvent({
        oidcAuth: { token: 'token', expiresAt: null },
        headers: { 'content-length': '100000' },
      }),
    );

    expect(response.status).toBe(413);
  });

  it('should answer 400 for an invalid card when signed in', async () => {
    const response = await POST(
      toEvent({ oidcAuth: { token: 'token', expiresAt: null } }),
    );

    expect(response.status).toBe(400);
  });
});
