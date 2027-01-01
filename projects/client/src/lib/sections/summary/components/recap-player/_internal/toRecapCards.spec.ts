import { toRecapMoments } from '$lib/requests/_internal/toRecapMoments.ts';
import { toRecapStandings } from '$lib/requests/_internal/toRecapStandings.ts';
import { SeasonRecapPublicResponseMock } from '$mocks/data/summary/season-recap/response/SeasonRecapPublicResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { toRecapBars } from './toRecapBars.ts';
import { toRecapCards } from './toRecapCards.ts';

const STILL = {
  url: 'https://media.trakt.tv/still.webp' as const,
  x: 40,
  y: 30,
};

const toSeason = (season: number) => {
  const response = { ...SeasonRecapPublicResponseMock, season };

  return {
    season,
    moments: toRecapMoments(response),
    standings: toRecapStandings(response),
  };
};

describe('util: toRecapCards', () => {
  it('should be empty without a recap', () => {
    expect(toRecapCards([])).toEqual([]);
  });

  it('should open on the title, then tell moments before standings', () => {
    expect(toRecapCards([toSeason(1)]).map(({ kind }) => kind)).toEqual([
      'title',
      'moment',
      'moment',
      'standing',
      'standing',
      'standing',
      'standing',
    ]);
  });

  it('should only tell where things stand after the last season', () => {
    const cards = toRecapCards([toSeason(1), toSeason(2)]);
    const standings = cards.filter(({ kind }) => kind === 'standing');

    expect(standings.every(({ season }) => season === 2)).toBe(true);
  });

  it('should keep the last still for a moment without one', () => {
    const [first, second] = toSeason(1).moments;
    const cards = toRecapCards([
      { ...toSeason(1), moments: [{ ...first!, still: STILL }, second!] },
    ]);

    expect(cards[2]?.still).toEqual(STILL);
  });
});

describe('util: toRecapBars', () => {
  it('should draw one bar per card', () => {
    const cards = toRecapCards([toSeason(1)]);

    expect(toRecapBars(cards)).toHaveLength(cards.length);
  });

  it('should draw one bar per season when the recap is long', () => {
    const cards = toRecapCards([1, 2, 3, 4, 5, 6].map(toSeason));
    const bars = toRecapBars(cards);

    expect(bars.map(({ key }) => key)).toEqual([
      'season-1',
      'season-2',
      'season-3',
      'season-4',
      'season-5',
      'season-6',
      'standings',
    ]);
    expect(bars.reduce((total, { count }) => total + count, 0)).toBe(
      cards.length,
    );
  });
});
