import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { yirPersonaQuery } from './yirPersonaQuery.ts';

const PERSONA_URL = 'http://localhost/users/me/yir/2026/persona';

describe('yirPersonaQuery', () => {
  it('should refetch when the VIP status changes', () => {
    const { queryKey } = yirPersonaQuery({ slug: 'me', year: 2026 });

    expect(queryKey).to.include(InvalidateAction.Vip.Updated);
  });

  it('should report preparing on a 202', async () => {
    server.use(
      http.get(PERSONA_URL, () =>
        HttpResponse.json({ status: 'preparing' }, { status: 202 }),
      ),
    );

    const result = await yirPersonaQuery({ slug: 'me', year: 2026 }).execute();

    expect(result).toEqual({
      persona: null,
      isPreparing: true,
      isRetryable: false,
      isYearOpen: true,
      hasNoPlays: false,
    });
  });

  it('should report no persona on a 404', async () => {
    server.use(
      http.get(PERSONA_URL, () =>
        HttpResponse.json({ error: 'persona_not_found' }, { status: 404 }),
      ),
    );

    const result = await yirPersonaQuery({ slug: 'me', year: 2026 }).execute();

    expect(result).toEqual({
      persona: null,
      isPreparing: false,
      isRetryable: false,
      isYearOpen: true,
      hasNoPlays: false,
    });
  });

  it('should report a retryable failure on a 503', async () => {
    server.use(
      http.get(PERSONA_URL, () =>
        HttpResponse.json({ error: 'unavailable' }, { status: 503 }),
      ),
    );

    const result = await yirPersonaQuery({ slug: 'me', year: 2026 }).execute();

    expect(result).toEqual({
      persona: null,
      isPreparing: false,
      isRetryable: true,
      isYearOpen: true,
      hasNoPlays: false,
    });
  });
});
