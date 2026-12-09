import { describe, expect, it } from 'vitest';
import { toAwardTimelineTicks } from './toAwardTimelineTicks.ts';

const toYears = (ticks: ReadonlyArray<{ year: number }>) =>
  ticks.map((tick) => tick.year);

describe('util: toAwardTimelineTicks', () => {
  it('should label every decade on a wide chart', () => {
    const ticks = toAwardTimelineTicks({
      start: 1955,
      end: 2026,
      step: 10,
      width: 1100,
    });

    expect(toYears(ticks)).to.deep.equal([
      1960, 1970, 1980, 1990, 2000, 2010, 2020,
    ]);
  });

  it('should label every twenty years and keep clear of now on a phone', () => {
    const ticks = toAwardTimelineTicks({
      start: 1955,
      end: 2026,
      step: 20,
      width: 330,
    });

    expect(toYears(ticks)).to.deep.equal([1960, 1980, 2000]);
  });

  it('should keep every label before it is measured', () => {
    const ticks = toAwardTimelineTicks({
      start: 2003,
      end: 2026,
      step: 10,
      width: 0,
    });

    expect(toYears(ticks)).to.deep.equal([2010, 2020]);
  });

  it('should stay empty for a career that started this year', () => {
    const ticks = toAwardTimelineTicks({
      start: 2026,
      end: 2026,
      step: 10,
      width: 1100,
    });

    expect(ticks).to.deep.equal([]);
  });
});
