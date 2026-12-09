import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';
import { MovieOppenheimerAwardsMappedMock } from '$mocks/data/awards/mapped/MovieOppenheimerAwardsMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toAwardGroups } from './toAwardGroups.ts';
import { toAwardHighlights } from './toAwardHighlights.ts';

const [, director] = MovieOppenheimerAwardsMappedMock;
const TODAY = new Date('2026-11-10');

function credit(id: number, category: string, won: boolean): AwardEntry {
  if (!director) throw new Error('missing mock entry');
  return {
    ...director,
    key: `${director.key}-${id}-${category}`,
    category,
    won,
    person: {
      id,
      slug: `person-${id}`,
      name: `Person ${id}`,
      headshot: {
        url: {
          medium: 'https://walter.trakt.tv/headshot.jpg',
          thumb: 'https://walter.trakt.tv/headshot.jpg',
        },
      },
    },
  };
}

describe('util: toAwardHighlights', () => {
  it('should count a category with several recipients once', () => {
    const entries = [
      credit(1, 'Best Original Song', true),
      credit(2, 'Best Original Song', true),
      credit(3, 'Best Original Song', true),
      credit(4, 'Best Actress', true),
      credit(1, 'Best Picture', false),
    ];
    const groups = toAwardGroups({ entries, today: TODAY });
    const [oscars] = groups;

    expect(entries).to.have.length(5);
    expect(oscars?.wins).to.equal(2);
    expect(oscars?.nominations).to.equal(3);
    expect(toAwardHighlights(groups).totalWins).to.equal(2);
  });

  it('should cap the columns, the wins in a column and the phone list', () => {
    const groups = toAwardGroups({
      entries: MovieOppenheimerAwardsMappedMock,
      today: TODAY,
    });
    const highlights = toAwardHighlights(groups);

    expect(highlights.totalWins).to.equal(12);
    expect(highlights.topWins).to.have.length(3);
    expect(highlights.columns.map(({ wins }) => wins.length)).to.deep.equal([
      3, 3,
    ]);
    expect(highlights.columns.map(({ moreWins }) => moreWins)).to.deep.equal([
      4, 2,
    ]);
  });

  it('should skip ceremonies without a win', () => {
    const groups = toAwardGroups({
      entries: [credit(1, 'Best Picture', false)],
      today: TODAY,
    });

    expect(toAwardHighlights(groups).columns).to.deep.equal([]);
  });
});
