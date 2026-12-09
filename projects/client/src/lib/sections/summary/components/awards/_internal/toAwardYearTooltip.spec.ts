import { PersonGiamattiAwardsMappedMock } from '$mocks/data/awards/mapped/PersonGiamattiAwardsMappedMock.ts';
import { describe, expect, it } from 'vitest';
import type { AwardTimelineYear } from './models/AwardTimeline.ts';
import { toAwardYearTooltip } from './toAwardYearTooltip.ts';

const [HOLDOVERS] = PersonGiamattiAwardsMappedMock;

function toYear(year: Partial<AwardTimelineYear>): AwardTimelineYear {
  return {
    key: 'year-1986',
    year: 1986,
    x: 40,
    isWon: false,
    entries: [],
    titleCount: 0,
    dots: 0,
    hasMore: false,
    ...year,
  };
}

describe('util: toAwardYearTooltip', () => {
  it('should name the year, its titles and its win', () => {
    const won = HOLDOVERS && {
      ...HOLDOVERS,
      won: true,
      category: 'Best Supporting Actor',
      media: HOLDOVERS.media && {
        ...HOLDOVERS.media,
        title: 'Hannah and Her Sisters',
      },
    };

    expect(
      toAwardYearTooltip(
        toYear({ titleCount: 3, entries: won ? [won] : [], isWon: true }),
      ),
    ).to.equal(
      '1986 · 3 titles · Won: Best Supporting Actor, Hannah and Her Sisters',
    );
  });

  it('should count a single title in the singular', () => {
    expect(toAwardYearTooltip(toYear({ titleCount: 1 }))).to.equal(
      '1986 · 1 title',
    );
  });

  it('should list a nomination without titles that year', () => {
    expect(
      toAwardYearTooltip(
        toYear({ year: 2023, entries: HOLDOVERS ? [HOLDOVERS] : [] }),
      ),
    ).to.equal('2023 · Nominated: Best Actor, The Holdovers');
  });
});
