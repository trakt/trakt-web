import { describe, expect, it } from 'vitest';
import type { YirPersonaResponse } from './mapToYirPersonaResult.ts';
import { toYirPersonaState } from './toYirPersonaState.ts';

const body: YirPersonaResponse = {
  persona: 'anime-voyager',
  runner_up: null,
  confidence: 'strong',
  rarity: 6,
  card_number: 1234,
  traits: [],
  highlights: [],
  runner_up_highlights: [],
  scores: {} as YirPersonaResponse['scores'],
  streak: { longest: 205, started_at: null },
  monthly: [],
};

const json = (payload: unknown, status: number) =>
  new Response(JSON.stringify(payload), { status });

const closed = {
  persona: null,
  isPreparing: false,
  isRetryable: false,
  isYearOpen: false,
};

describe('util: toYirPersonaState', () => {
  it('should answer an open year with the mapped persona', async () => {
    const state = await toYirPersonaState(json(body, 200));

    expect(state.isYearOpen).toBe(true);
    expect(state.persona?.persona).toBe('anime-voyager');
  });

  it('should answer a persona that is still being prepared', async () => {
    const state = await toYirPersonaState(json({ status: 'preparing' }, 202));

    expect(state).toEqual({
      persona: null,
      isPreparing: true,
      isRetryable: false,
      isYearOpen: true,
    });
  });

  it('should answer a year that is not open yet without a persona', async () => {
    const state = await toYirPersonaState(
      json({ error: 'year_not_open' }, 403),
    );

    expect(state).toEqual(closed);
  });

  it('should keep the year open when the viewer is refused for being non-VIP', async () => {
    const state = await toYirPersonaState(json({ error: 'vip_required' }, 403));

    expect(state).toEqual({ ...closed, isRetryable: true, isYearOpen: true });
  });

  it('should keep the year open when a refusal has no readable body', async () => {
    const state = await toYirPersonaState(
      new Response('nope', { status: 403 }),
    );

    expect(state).toEqual({ ...closed, isRetryable: true, isYearOpen: true });
  });

  it('should keep the year open when the persona is not found', async () => {
    const state = await toYirPersonaState(
      json({ error: 'year_not_open' }, 404),
    );

    expect(state).toEqual({ ...closed, isYearOpen: true });
  });
});
