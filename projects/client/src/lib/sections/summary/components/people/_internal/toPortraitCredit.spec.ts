import type { MediaCredits } from '$lib/requests/models/MediaCredits.ts';
import { describe, expect, it } from 'vitest';
import { toPortraitCredit } from './toPortraitCredit.ts';

const entry = (id: number, title: string) => ({ id, title }) as never;

const credits = new Map([
  [
    'acting',
    [
      {
        type: 'cast',
        key: 'a',
        character: 'Juliette Nichols',
        media: entry(180770, 'Silo'),
      },
      { type: 'cast', key: 'b', character: ' ', media: entry(2, 'Blank') },
    ],
  ],
  [
    'directing',
    [{ type: 'crew', key: 'c', job: 'Director', media: entry(3, 'Crew') }],
  ],
]) as unknown as MediaCredits;

describe('util: toPortraitCredit', () => {
  it('should find the character and title of the credit', () => {
    expect(toPortraitCredit({ credits, mediaId: 180770 })).toEqual({
      character: 'Juliette Nichols',
      title: 'Silo',
    });
  });

  it('should leave the character out when it is blank', () => {
    expect(toPortraitCredit({ credits, mediaId: 2 })).toEqual({
      character: null,
      title: 'Blank',
    });
  });

  it('should ignore crew credits and unknown titles', () => {
    const empty = { character: null, title: null };

    expect(toPortraitCredit({ credits, mediaId: 3 })).toEqual(empty);
    expect(toPortraitCredit({ credits, mediaId: 99 })).toEqual(empty);
    expect(toPortraitCredit({ credits: undefined, mediaId: 1 })).toEqual(empty);
  });
});
