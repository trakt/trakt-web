import { describe, expect, it } from 'vitest';
import { toRecapMoments } from './toRecapMoments.ts';

const STILL = {
  url: 'https://media.trakt.tv/still.webp' as const,
  x: 40,
  y: 30,
};
const source = { season: 2, keyPoints: ['First', '**Second**', 'Third'] };

describe('mapper: toRecapMoments', () => {
  it('should keep the written order without tags', () => {
    expect(toRecapMoments(source).map(({ text }) => text)).toEqual([
      'First',
      'Second',
      'Third',
    ]);
  });

  it('should follow the tagged order and carry its episode and still', () => {
    const moments = toRecapMoments({
      ...source,
      scenes: {
        moments: [
          { point: 2, episode: { number: 1, title: 'Pilot' }, still: STILL },
          { point: 0, episode: null, still: null },
        ],
        standings: [],
      },
    });

    expect(moments.map(({ key }) => key)).toEqual([
      'recap-moment-2-2',
      'recap-moment-2-0',
      'recap-moment-2-1',
    ]);
    expect(moments[0]).toMatchObject({
      episode: { number: 1, title: 'Pilot' },
      still: STILL,
    });
  });

  it('should skip a tag for a point that no longer exists', () => {
    const moments = toRecapMoments({
      ...source,
      scenes: {
        moments: [{ point: 9, episode: null, still: null }],
        standings: [],
      },
    });

    expect(moments).toHaveLength(3);
  });
});
