import type { YirMostWatchedItem } from '$lib/requests/models/YirDetail.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { pickYirComingBack } from './pickYirComingBack.ts';

const item = (
  id: number,
  status: YirMostWatchedItem['entry']['status'],
  plays: number,
): YirMostWatchedItem => ({
  plays,
  minutes: plays * 40,
  entry: { ...ShowSiloMappedMock, id, status },
});

describe('util: pickYirComingBack', () => {
  it('should keep only shows that are still running', () => {
    const picked = pickYirComingBack({
      mostWatched: [
        item(1, 'returning series', 10),
        item(2, 'ended', 50),
        item(3, 'canceled', 40),
      ],
    });

    expect(picked.map((show) => show.entry.id)).toEqual([1]);
  });

  it('should order by plays and stop at five', () => {
    const picked = pickYirComingBack({
      mostWatched: [1, 2, 3, 4, 5, 6].map((id) =>
        item(id, 'returning series', id),
      ),
    });

    expect(picked.map((show) => show.entry.id)).toEqual([6, 5, 4, 3, 2]);
  });
});
