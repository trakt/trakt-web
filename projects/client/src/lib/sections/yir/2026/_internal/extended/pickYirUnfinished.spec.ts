import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { WatchedShow } from '$lib/features/auth/queries/currentUserWatchedShowsQuery.ts';
import type { UpNextEntry } from '$lib/requests/models/UpNextEntry.ts';
import { UpNextMappedMock } from '$mocks/data/sync/mapped/UpNextMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { pickYirUnfinished } from './pickYirUnfinished.ts';

const NOW = new Date('2026-11-09T12:00:00Z');
const base = UpNextMappedMock.at(0) as UpNextEntry;

const entry = (id: number, overrides: Partial<UpNextEntry>): UpNextEntry => ({
  ...base,
  show: { ...base.show, id, key: `show-${id}`, slug: `show-${id}` },
  total: 10,
  completed: 5,
  lastWatchedAt: new Date('2026-05-01T12:00:00Z'),
  ...overrides,
});

describe('util: pickYirUnfinished', () => {
  it('should keep shows last watched in the year at least a month ago', () => {
    const picked = pickYirUnfinished({
      entries: [
        entry(1, {}),
        entry(2, { lastWatchedAt: new Date('2026-11-01T12:00:00Z') }),
        entry(3, { lastWatchedAt: new Date('2025-05-01T12:00:00Z') }),
      ],
      year: 2026,
      now: NOW,
    });

    expect(picked.map((show) => show.slug)).toEqual(['show-1']);
  });

  it('should drop finished and untouched shows', () => {
    const picked = pickYirUnfinished({
      entries: [
        entry(1, { completed: 10 }),
        entry(2, { completed: 0 }),
        entry(3, { total: 0, completed: 0 }),
      ],
      year: 2026,
      now: NOW,
    });

    expect(picked).toEqual([]);
  });

  it('should list the shows closest to done first, three at most', () => {
    const picked = pickYirUnfinished({
      entries: [
        entry(1, { completed: 2 }),
        entry(2, { completed: 9 }),
        entry(3, { completed: 5 }),
        entry(4, { completed: 7 }),
      ],
      year: 2026,
      now: NOW,
    });

    expect(picked.map((show) => show.slug)).toEqual([
      'show-2',
      'show-4',
      'show-3',
    ]);
  });

  it('should fall back to the history when Up Next has no watch date', () => {
    const history: UserHistory = {
      movies: new Map(),
      shows: new Map([
        [
          1,
          {
            id: 1,
            episodes: [
              {
                season: 1,
                episodeId: 1,
                watchedAt: new Date('2026-02-01'),
                plays: 1,
              },
              {
                season: 1,
                episodeId: 2,
                watchedAt: new Date('2026-03-01'),
                plays: 1,
              },
            ],
          } as WatchedShow,
        ],
      ]),
    };

    const picked = pickYirUnfinished({
      entries: [entry(1, { lastWatchedAt: null })],
      year: 2026,
      now: NOW,
      history,
    });

    expect(picked.at(0)?.lastWatchedAt).toEqual(new Date('2026-03-01'));
  });
});
