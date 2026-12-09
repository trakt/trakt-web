import { describe, expect, it } from 'vitest';
import { toPersonStripColumns } from './toPersonStripColumns.ts';

describe('util: toPersonStripColumns', () => {
  it('should show both columns when each has data', () => {
    expect(toPersonStripColumns({ watched: 9, knownFor: 37 })).to.deep.equal([
      'history',
      'known-for',
    ]);
  });

  it('should hide your history when nothing was watched or signed out', () => {
    expect(toPersonStripColumns({ watched: 0, knownFor: 37 })).to.deep.equal([
      'known-for',
    ]);
  });

  it('should show no columns when there is no data at all', () => {
    expect(toPersonStripColumns({ watched: 0, knownFor: 0 })).to.deep.equal([]);
  });
});
