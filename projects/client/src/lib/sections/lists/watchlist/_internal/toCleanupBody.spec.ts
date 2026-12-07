import { describe, expect, it } from 'vitest';
import type { CleanupTarget } from './CleanupTarget.ts';
import { toCleanupBody } from './toCleanupBody.ts';

const MOVIE: CleanupTarget = { type: 'movie', id: 1, title: 'One' };
const SHOW: CleanupTarget = { type: 'show', id: 2, title: 'Two' };

describe('util: toCleanupBody', () => {
  it('should send movies and shows in one body', () => {
    expect(
      toCleanupBody({
        targets: [MOVIE, SHOW, { ...MOVIE, id: 3, title: 'Three' }],
        includeNotes: false,
      }),
    ).toEqual({
      movies: [{ ids: { trakt: 1 } }, { ids: { trakt: 3 } }],
      shows: [{ ids: { trakt: 2 } }],
    });
  });

  it('should leave out a type without titles', () => {
    expect(toCleanupBody({ targets: [SHOW], includeNotes: false })).toEqual({
      shows: [{ ids: { trakt: 2 } }],
    });
  });

  it('should keep ids only when removing, even for a title with a note', () => {
    expect(
      toCleanupBody({
        targets: [{ ...MOVIE, notes: 'Watch with Sam' }],
        includeNotes: false,
      }),
    ).toEqual({ movies: [{ ids: { trakt: 1 } }] });
  });

  it('should send the note of each title when adding back', () => {
    expect(
      toCleanupBody({
        targets: [{ ...MOVIE, notes: 'Watch with Sam' }, SHOW],
        includeNotes: true,
      }),
    ).toEqual({
      movies: [{ ids: { trakt: 1 }, notes: 'Watch with Sam' }],
      shows: [{ ids: { trakt: 2 } }],
    });
  });

  it('should leave out an empty note', () => {
    expect(
      toCleanupBody({
        targets: [
          { ...MOVIE, notes: '' },
          { ...SHOW, notes: null },
        ],
        includeNotes: true,
      }),
    ).toEqual({
      movies: [{ ids: { trakt: 1 } }],
      shows: [{ ids: { trakt: 2 } }],
    });
  });
});
