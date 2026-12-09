import { PersonGiamattiAwardsMappedMock } from '$mocks/data/awards/mapped/PersonGiamattiAwardsMappedMock.ts';
import { PersonStreepAwardsMappedMock } from '$mocks/data/awards/mapped/PersonStreepAwardsMappedMock.ts';
import { describe, expect, it } from 'vitest';
import type { CareerTitle } from './models/CareerTitle.ts';
import { toAwardTimeline } from './toAwardTimeline.ts';

const TODAY = new Date('2026-11-10T00:00');

function toTitle(slug: string, year: number): CareerTitle {
  return {
    key: `movie-${slug}`,
    type: 'movie',
    slug,
    title: slug,
    year,
    position: 'acting',
  };
}

function toTitles(year: number, count: number): CareerTitle[] {
  return Array.from({ length: count }, (_, index) =>
    toTitle(`title-${year}-${index}`, year),
  );
}

const STREEP_TITLES = [
  toTitle('julia-1977', 1977),
  toTitle('kramer-vs-kramer-1979', 1979),
  toTitle('manhattan-1979', 1979),
  toTitle('the-seduction-of-joe-tynan-1979', 1979),
  toTitle('sophie-s-choice-1982', 1982),
];

describe('util: toAwardTimeline', () => {
  it('should span from the first credit to now', () => {
    const timeline = toAwardTimeline({
      entries: PersonStreepAwardsMappedMock,
      titles: STREEP_TITLES,
      today: TODAY,
    });

    expect(timeline.start).to.equal(1977);
    expect(timeline.end).to.equal(2026);
    expect(timeline.years.at(0)).to.include({ year: 1977, x: 0 });
  });

  it('should fall back to the year of the first nominated work', () => {
    const timeline = toAwardTimeline({
      entries: PersonStreepAwardsMappedMock,
      titles: [],
      today: TODAY,
    });

    expect(timeline.start).to.equal(1978);
  });

  it('should stay finite without awards or credits', () => {
    const timeline = toAwardTimeline({
      entries: [],
      titles: [],
      today: TODAY,
    });

    expect(timeline.start).to.equal(2026);
    expect(timeline.years).to.deep.equal([]);
    expect(timeline.beams).to.deep.equal([]);
  });

  it('should merge awards of the same year into one beam', () => {
    const timeline = toAwardTimeline({
      entries: PersonStreepAwardsMappedMock,
      titles: STREEP_TITLES,
      today: TODAY,
    });

    const years = timeline.beams.map((beam) => beam.year);
    expect(years).to.deep.equal([...new Set(years)].sort((a, b) => a - b));
    expect(
      timeline.years.reduce((total, year) => total + year.entries.length, 0),
    ).to.equal(PersonStreepAwardsMappedMock.length);
    expect(
      timeline.years.find((year) => year.year === 2011)?.entries.at(0)?.won,
    ).to.equal(true);
  });

  it('should name the won title on a win beam only', () => {
    const timeline = toAwardTimeline({
      entries: PersonStreepAwardsMappedMock,
      titles: STREEP_TITLES,
      today: TODAY,
    });
    const won = timeline.beams.filter((beam) => beam.isWon);
    const nominated = timeline.beams.filter((beam) => !beam.isWon);

    expect(won.every((beam) => beam.title != null)).to.equal(true);
    expect(nominated.every((beam) => beam.title == null)).to.equal(true);
  });

  it('should give a year one dot per title', () => {
    const timeline = toAwardTimeline({
      entries: PersonStreepAwardsMappedMock,
      titles: STREEP_TITLES,
      today: TODAY,
    });
    const year1979 = timeline.years.find((year) => year.year === 1979);

    expect(year1979).to.include({ titleCount: 3, dots: 3, hasMore: false });
  });

  it('should cap a stack at 8 dots', () => {
    const timeline = toAwardTimeline({
      entries: [],
      titles: [...toTitles(1990, 8), ...toTitles(1991, 9)],
      today: TODAY,
    });
    const [full, over] = timeline.years;

    expect(full).to.include({ titleCount: 8, dots: 8, hasMore: false });
    expect(over).to.include({ titleCount: 9, dots: 7, hasMore: true });
  });

  it('should show nothing for a year with an award and no titles', () => {
    const timeline = toAwardTimeline({
      entries: PersonGiamattiAwardsMappedMock,
      titles: [toTitle('sideways-2004', 2004)],
      today: TODAY,
    });
    const year2023 = timeline.years.find((year) => year.year === 2023);

    expect(year2023).to.include({ titleCount: 0, dots: 0, hasMore: false });
  });

  it('should leave titles after this year off the axis', () => {
    const timeline = toAwardTimeline({
      entries: PersonGiamattiAwardsMappedMock,
      titles: [toTitle('sideways-2004', 2004), toTitle('upcoming-2028', 2028)],
      today: TODAY,
    });

    expect(timeline.years.map((year) => year.year)).to.not.include(2028);
    expect(timeline.end).to.equal(2026);
  });
});
