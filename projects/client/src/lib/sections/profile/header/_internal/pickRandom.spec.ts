import { describe, expect, it } from 'vitest';
import { pickRandom } from './pickRandom.ts';

const PEOPLE = ['ana', 'ben', 'cy', 'dee', 'eli', 'fay', 'gus'];

describe('util: pickRandom', () => {
  it('should draw the asked number without repeats', () => {
    const picked = pickRandom(PEOPLE, 3, 42);

    expect(picked).to.have.length(3);
    expect(new Set(picked).size).to.equal(3);
    picked.forEach((person) => expect(PEOPLE).to.include(person));
  });

  it('should make the same draw for the same seed', () => {
    expect(pickRandom(PEOPLE, 3, 7)).to.deep.equal(pickRandom(PEOPLE, 3, 7));
  });

  it('should hand back everything when there are fewer than asked', () => {
    expect(pickRandom(['ana', 'ben'], 3, 1)).to.have.length(2);
    expect(pickRandom([], 3, 1)).to.deep.equal([]);
  });
});
