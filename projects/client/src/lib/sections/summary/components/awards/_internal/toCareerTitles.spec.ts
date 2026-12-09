import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';
import type {
  MediaCredit,
  MediaCredits,
} from '$lib/requests/models/MediaCredits.ts';
import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import { describe, expect, it } from 'vitest';
import { toCareerTitles } from './toCareerTitles.ts';

function toMedia(
  slug: string,
  year: number | null,
  type: MediaEntry['type'] = 'movie',
): MediaEntry {
  return {
    key: `${type}-${slug}`,
    slug,
    year,
    title: slug,
    type,
  } as MediaEntry;
}

function toCredits(
  entries: ReadonlyArray<[CrewPosition, MediaEntry, number?]>,
): MediaCredits {
  return entries.reduce((credits, [position, media, episodeCount]) => {
    const credit: MediaCredit = {
      media,
      key: media.key,
      job: position,
      type: 'crew',
      ...(episodeCount != null ? { episodeCount } : {}),
    };
    return credits.set(position, [...(credits.get(position) ?? []), credit]);
  }, new Map<CrewPosition, MediaCredit[]>());
}

describe('util: toCareerTitles', () => {
  it('should return nothing without credits', () => {
    expect(toCareerTitles([undefined, new Map()])).to.deep.equal([]);
  });

  it('should list a title once, under its lead role', () => {
    const oppenheimer = toMedia('oppenheimer-2023', 2023);
    const titles = toCareerTitles([
      toCredits([
        ['production', oppenheimer],
        ['writing', oppenheimer],
        ['directing', oppenheimer],
      ]),
    ]);

    expect(titles).to.have.length(1);
    expect(titles.at(0)).to.include({ year: 2023, position: 'directing' });
  });

  it('should leave out self appearances and undated titles', () => {
    const titles = toCareerTitles([
      toCredits([
        ['self', toMedia('golden-globe-awards-1944', 1944)],
        ['directing', toMedia('the-odyssey', null)],
        ['directing', toMedia('memento-2000', 2000)],
      ]),
    ]);

    expect(titles.map((title) => title.slug)).to.deep.equal(['memento-2000']);
  });

  it('should order titles by year', () => {
    const titles = toCareerTitles([
      toCredits([['directing', toMedia('tenet-2020', 2020)]]),
      toCredits([['acting', toMedia('tarantella-1990', 1990)]]),
    ]);

    expect(titles.map((title) => title.year)).to.deep.equal([1990, 2020]);
  });

  it('should leave out one-off guest spots on a show', () => {
    const titles = toCareerTitles([
      toCredits([
        ['acting', toMedia('law-order', 1990, 'show'), 1],
        ['acting', toMedia('the-bear', 2022, 'show'), 28],
      ]),
    ]);

    expect(titles.map((title) => title.slug)).to.deep.equal(['the-bear']);
  });
});
