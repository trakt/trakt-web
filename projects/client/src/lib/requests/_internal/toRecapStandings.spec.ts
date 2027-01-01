import { SeasonRecapPublicResponseMock } from '$mocks/data/summary/season-recap/response/SeasonRecapPublicResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { toRecapStandings } from './toRecapStandings.ts';

const tag = (lines: number[], about: string | null) =>
  toRecapStandings({
    ...SeasonRecapPublicResponseMock,
    scenes: { moments: [], standings: [{ lines, about, still: null }] },
  }).at(0);

describe('mapper: toRecapStandings', () => {
  it('should split the name from the rest of the line', () => {
    expect(tag([3], 'Harmony Cobel')).toMatchObject({
      about: 'Harmony Cobel',
      text: 'has been suspended by the board.',
    });
  });

  it('should keep the whole line when the name is not its opening words', () => {
    expect(tag([2], 'Burt')).toMatchObject({
      about: null,
      text: 'Irving and Burt are no longer together.',
      portraits: [],
    });
  });

  it('should join lines about the same person', () => {
    expect(tag([3, 1], null)?.text).toBe(
      'Harmony Cobel has been suspended by the board. Dr. Strickland keeps infected children in stasis.',
    );
  });

  it('should keep every line once', () => {
    const standings = toRecapStandings({
      ...SeasonRecapPublicResponseMock,
      scenes: {
        moments: [],
        standings: [{ lines: [3], about: null, still: null }],
      },
    });

    expect(standings).toHaveLength(4);
  });
});
