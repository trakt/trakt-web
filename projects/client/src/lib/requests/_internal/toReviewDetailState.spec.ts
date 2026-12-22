import { UserMonthInReviewResponseMock } from '$mocks/data/users/response/UserMonthInReviewResponseMock.ts';
import { time } from '$lib/utils/timing/time.ts';
import { describe, expect, it } from 'vitest';
import { toReviewDetailState } from './toReviewDetailState.ts';
import { toReviewTtl } from './toReviewTtl.ts';

const json = (payload: unknown, status: number) =>
  new Response(JSON.stringify(payload), { status });

describe('util: toReviewDetailState', () => {
  it('should not read a 202 as a review', async () => {
    const state = await toReviewDetailState(json({ status: 'preparing' }, 202));

    expect(state).toEqual({
      body: { detail: null, isPreparing: true },
      status: 200,
    });
  });

  it('should map a finished review', async () => {
    const { body } = await toReviewDetailState(
      json(UserMonthInReviewResponseMock, 200),
    );

    expect(body?.isPreparing).toBe(false);
    expect(body?.detail).not.toBeNull();
  });

  it('should pass on an error status', async () => {
    const state = await toReviewDetailState(
      json({ error: 'review_not_ready' }, 404),
    );

    expect(state).toEqual({ body: null, status: 404 });
  });
});

describe('util: toReviewTtl', () => {
  it('should ask again right away while the review is being built', () => {
    expect(toReviewTtl({ detail: null, isPreparing: true })).toBe(0);
  });

  it('should keep a review with plays for an hour', async () => {
    const { body } = await toReviewDetailState(
      json(UserMonthInReviewResponseMock, 200),
    );

    expect(toReviewTtl(body)).toBe(time.hours(1));
  });

  it('should ask again right away when the review has no plays', async () => {
    const { body } = await toReviewDetailState(
      json(UserMonthInReviewResponseMock, 200),
    );
    const detail = body?.detail;
    if (!detail) throw new Error('expected a review');

    const { stats } = detail;
    const playCounts = { ...stats.all.playCounts, total: 0 };
    const empty = {
      ...detail,
      stats: { ...stats, all: { ...stats.all, playCounts } },
    };

    expect(toReviewTtl({ detail: empty, isPreparing: false })).toBe(0);
  });
});
