import { describe, expect, it } from 'vitest';
import type { AwardTimelineBeam } from './models/AwardTimeline.ts';
import { toAwardBeamLabels } from './toAwardBeamLabels.ts';

function toWin(year: number, x: number, title: string): AwardTimelineBeam {
  return { key: `beam-${year}`, year, x, isWon: true, title };
}

const CAINE = [
  toWin(1986, 43.7, 'Hannah and Her Sisters'),
  toWin(1999, 62, 'The Cider House Rules'),
];

describe('util: toAwardBeamLabels', () => {
  it('should name the film on wins that sit apart', () => {
    const labels = toAwardBeamLabels({
      beams: CAINE,
      width: 1100,
      hasTitles: true,
    });

    expect(
      labels.map(({ year, title, line }) => ({ year, title, line })),
    ).to.deep.equal([
      { year: 1986, title: 'Hannah and Her Sisters', line: 0 },
      { year: 1999, title: 'Cider House Rules', line: 0 },
    ]);
  });

  it('should leave nominations unlabelled', () => {
    const labels = toAwardBeamLabels({
      beams: [...CAINE, { key: 'beam-2002', year: 2002, x: 66, isWon: false }],
      width: 1100,
      hasTitles: true,
    });

    expect(labels.map((label) => label.year)).to.deep.equal([1986, 1999]);
  });

  it('should shorten the wider of two crowded films first', () => {
    const labels = toAwardBeamLabels({
      beams: CAINE,
      width: 724,
      hasTitles: true,
    });

    expect(labels.map((label) => label.title)).to.deep.equal([
      'Hannah',
      'Cider House Rules',
    ]);
  });

  it('should drop the films of two wins that would touch', () => {
    const labels = toAwardBeamLabels({
      beams: [
        toWin(1986, 40, 'The Whistle Blower'),
        toWin(1990, 46, 'Dirty Rotten Scoundrels'),
        toWin(2010, 80, 'Inception'),
      ],
      width: 1100,
      hasTitles: true,
    });

    expect(labels.map(({ title, line }) => ({ title, line }))).to.deep.equal([
      { title: undefined, line: 0 },
      { title: undefined, line: 0 },
      { title: 'Inception', line: 0 },
    ]);
  });

  it('should raise the later year when the years still touch', () => {
    const labels = toAwardBeamLabels({
      beams: [
        toWin(1986, 40, 'Hannah and Her Sisters'),
        toWin(1987, 41.5, 'The Whistle Blower'),
      ],
      width: 1100,
      hasTitles: true,
    });

    expect(labels.map(({ title, line }) => ({ title, line }))).to.deep.equal([
      { title: undefined, line: 0 },
      { title: undefined, line: 1 },
    ]);
  });

  it('should name only years when there are more than four wins', () => {
    const labels = toAwardBeamLabels({
      beams: [10, 30, 50, 70, 90].map((x, index) =>
        toWin(1980 + index * 10, x, 'Win'),
      ),
      width: 1100,
      hasTitles: true,
    });

    expect(labels.every((label) => label.title == null)).to.equal(true);
  });

  it('should name only years on a phone', () => {
    const labels = toAwardBeamLabels({
      beams: CAINE,
      width: 330,
      hasTitles: false,
    });

    expect(labels.map(({ title, line }) => ({ title, line }))).to.deep.equal([
      { title: undefined, line: 0 },
      { title: undefined, line: 0 },
    ]);
  });

  it('should cut a subtitle and truncate a long title', () => {
    const labels = toAwardBeamLabels({
      beams: [
        toWin(1990, 20, 'The Lord of the Rings: The Return of the King'),
        toWin(2010, 70, 'Everything Everywhere All at Once'),
      ],
      width: 1100,
      hasTitles: true,
    });

    expect(labels.map((label) => label.title)).to.deep.equal([
      'Lord of the Rings',
      'Everything Everywhere…',
    ]);
  });

  it('should keep a label at the edge inside the chart', () => {
    const [label] = toAwardBeamLabels({
      beams: [toWin(2025, 100, 'The Brutalist')],
      width: 1100,
      hasTitles: true,
    });

    expect(label?.offset).to.be.below(0);
  });
});
