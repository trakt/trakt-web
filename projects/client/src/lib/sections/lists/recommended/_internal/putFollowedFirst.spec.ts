import type { FollowedPersonTitle } from '$lib/requests/models/FollowedPersonTitle.ts';
import { describe, expect, it } from 'vitest';
import type { AnticipatedRecommendedEntry } from '../useAnticipatedRecommendedList.ts';
import { putFollowedFirst } from './putFollowedFirst.ts';

const media = (key: string) => ({ key }) as AnticipatedRecommendedEntry;
const followed = (key: string) =>
  ({
    key,
    media: media(key),
    people: [{ name: 'Danny Boyle' }],
  }) as FollowedPersonTitle;

describe('putFollowedFirst', () => {
  it('should put titles from followed people before recommendations', () => {
    const entries = putFollowedFirst(
      [followed('movie-3')],
      [media('movie-1'), media('show-2')],
    );

    expect(entries.map(({ key }) => key)).toEqual([
      'movie-3',
      'movie-1',
      'show-2',
    ]);
  });

  it('should show a title once and keep who it is from', () => {
    const entries = putFollowedFirst(
      [followed('movie-1')],
      [media('movie-1'), media('show-2')],
    );

    expect(entries.map(({ key }) => key)).toEqual(['movie-1', 'show-2']);
    expect(entries[0]?.followedPeople?.[0]?.name).toBe('Danny Boyle');
  });

  it('should leave recommendations as they are when nothing is followed', () => {
    const recommended = [media('movie-1'), media('show-2')];

    expect(putFollowedFirst([], recommended)).toEqual(recommended);
  });
});
