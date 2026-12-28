import { EpisodeSiloCommentsMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloCommentsMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { toThreadMembers } from './toThreadMembers.ts';

const base = assertDefined(EpisodeSiloCommentsMappedMock.at(0));

const toComment = (userId: number, day: number) => ({
  ...base,
  id: userId * 100 + day,
  createdAt: new Date(2026, 0, day),
  user: { ...base.user, id: userId },
});

const toIds = (replies: ReturnType<typeof toComment>[], currentUserId = 0) =>
  toThreadMembers({ comment: toComment(1, 1), replies, currentUserId }).map(
    ({ id }) => id,
  );

describe('util: toThreadMembers', () => {
  it('should list the author first, then the latest repliers', () => {
    expect(toIds([toComment(2, 2), toComment(3, 3)])).toEqual([1, 3, 2]);
  });

  it('should list everyone once', () => {
    expect(
      toIds([
        toComment(2, 2),
        toComment(1, 3),
        toComment(3, 4),
        toComment(2, 5),
      ]),
    ).toEqual([1, 2, 3]);
  });

  it('should leave out the current user', () => {
    expect(toIds([toComment(2, 2), toComment(3, 3)], 3)).toEqual([1, 2]);
  });

  it('should list only the author when nobody replied', () => {
    expect(toIds([])).toEqual([1]);
  });
});
