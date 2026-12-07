import { describe, expect, it } from 'vitest';
import { toSendTracking } from './toSendTracking.ts';

describe('toSendTracking', () => {
  it('reports a full send with the shared type', () => {
    expect(
      toSendTracking({
        path: '/shows/severance/seasons/2',
        outcome: { status: 'sent', sent: [1, 2], rejected: 0 },
        totalItems: 2,
      }),
    ).toEqual({
      type: 'season',
      outcome: 'sent',
      totalItems: 2,
      successCount: 2,
    });
  });

  it('reports a partial send', () => {
    expect(
      toSendTracking({
        path: '/movies/dune-2021',
        outcome: { status: 'sent', sent: [1], rejected: 2 },
        totalItems: 3,
      }),
    ).toMatchObject({ type: 'movie', outcome: 'partial', successCount: 1 });
  });

  it.each([
    [{ status: 'limit-reached', limit: 50 } as const, 'limit'],
    [{ status: 'not-friends' } as const, 'rejected'],
    [{ status: 'failed' } as const, 'error'],
  ])('maps %o to %s with no recipients', (outcome, expected) => {
    expect(
      toSendTracking({
        path: '/lists/official/best-of',
        outcome,
        totalItems: 4,
      }),
    ).toEqual({
      type: 'list',
      outcome: expected,
      totalItems: 4,
      successCount: 0,
    });
  });

  it('falls back to other for an unknown path', () => {
    expect(
      toSendTracking({
        path: '/settings',
        outcome: { status: 'failed' },
        totalItems: 1,
      }).type,
    ).toBe('other');
  });
});
