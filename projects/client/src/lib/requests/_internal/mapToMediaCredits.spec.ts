import { PersonFergusonShowCreditsResponseMock } from '$mocks/data/people/response/PersonFergusonShowCreditsResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { mapToMediaCredits } from './mapToMediaCredits.ts';

const [ROLE] = PersonFergusonShowCreditsResponseMock.cast ?? [];

function toCastWith(character: string) {
  if (!ROLE) throw new Error('Ferguson mock has no cast');
  return mapToMediaCredits({ cast: [{ ...ROLE, character }] });
}

describe('mapToMediaCredits', () => {
  it.each([
    'Self',
    'Self - Presenter',
    'Self, Self - Presenter',
    'Self / Presenter',
  ])('should file "%s" as a self appearance', (character) => {
    const credits = toCastWith(character);

    expect(credits.get('self')).to.have.length(1);
    expect(credits.get('acting')).to.equal(undefined);
  });

  it('should keep a role named after itself as acting', () => {
    expect(toCastWith('Selfridge').get('acting')).to.have.length(1);
  });
});
