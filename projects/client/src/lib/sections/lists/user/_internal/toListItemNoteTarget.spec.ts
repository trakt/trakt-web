import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { describe, expect, it } from 'vitest';
import { toListItemNoteTarget } from './toListItemNoteTarget.ts';

type NoteList = Pick<MediaListSummary, 'slug' | 'user'>;

const listOf = (userSlug: string | null) =>
  ({ slug: 'heist-night', user: { slug: userSlug } }) as unknown as NoteList;

describe('util: toListItemNoteTarget', () => {
  it('should target the owner list item route', () => {
    expect(
      toListItemNoteTarget({
        list: listOf('justin'),
        listedItem: { id: 7, notes: 'Watch first' },
        title: 'Heat',
        canEdit: true,
      }),
    ).toEqual({
      list: { type: 'personal', userId: 'justin', listId: 'heist-night' },
      itemId: 7,
      title: 'Heat',
      notes: 'Watch first',
      canEdit: true,
    });
  });

  it('should have no target for a list without an owner slug', () => {
    expect(
      toListItemNoteTarget({
        list: listOf(null),
        listedItem: { id: 7, notes: null },
        title: 'Heat',
        canEdit: false,
      }),
    ).toBeNull();
  });
});
