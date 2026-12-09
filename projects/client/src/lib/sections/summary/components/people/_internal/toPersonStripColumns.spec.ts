import { describe, expect, it } from 'vitest';
import { toPersonStripColumns } from './toPersonStripColumns.ts';

describe('util: toPersonStripColumns', () => {
  it('should show all three columns when each has data', () => {
    expect(
      toPersonStripColumns({ watched: 9, knownFor: 37, awards: 3 }),
    ).to.deep.equal(['history', 'known-for', 'awards']);
  });

  it('should hide your history when nothing was watched or signed out', () => {
    expect(
      toPersonStripColumns({ watched: 0, knownFor: 37, awards: 3 }),
    ).to.deep.equal(['known-for', 'awards']);
  });

  it('should hide awards when the person has none', () => {
    expect(
      toPersonStripColumns({ watched: 9, knownFor: 37, awards: 0 }),
    ).to.deep.equal(['history', 'known-for']);
  });

  it('should show no columns when there is no data at all', () => {
    expect(
      toPersonStripColumns({ watched: 0, knownFor: 0, awards: 0 }),
    ).to.deep.equal([]);
  });
});
