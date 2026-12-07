import { describe, expect, it } from 'vitest';
import { toHoardTimeToGo } from './toHoardTimeToGo.ts';

describe('toHoardTimeToGo', () => {
  it('counts days under 60 nights', () => {
    expect(toHoardTimeToGo(1)).toEqual({ unit: 'days', count: 1 });
    expect(toHoardTimeToGo(59)).toEqual({ unit: 'days', count: 59 });
  });

  it('switches to months at 60 nights', () => {
    expect(toHoardTimeToGo(60)).toEqual({ unit: 'months', count: 2 });
  });

  it('keeps months up to 23', () => {
    expect(toHoardTimeToGo(699)).toEqual({ unit: 'months', count: 23 });
  });

  it('switches to years and months at 24 months', () => {
    expect(toHoardTimeToGo(730)).toEqual({
      unit: 'years',
      years: 2,
      months: 0,
    });
    expect(toHoardTimeToGo(760)).toEqual({
      unit: 'years',
      years: 2,
      months: 1,
    });
  });

  it('reports exact years with no months', () => {
    expect(toHoardTimeToGo(1095)).toEqual({
      unit: 'years',
      years: 3,
      months: 0,
    });
  });

  it('splits long waits into years and months', () => {
    expect(toHoardTimeToGo(1460 + 122)).toEqual({
      unit: 'years',
      years: 4,
      months: 4,
    });
  });
});
