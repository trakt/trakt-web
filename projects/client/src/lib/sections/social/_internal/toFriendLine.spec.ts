import type { ShareFriend } from '$lib/requests/models/ShareFriend.ts';
import { ShareFriendsMappedMock } from '$mocks/data/shares/mapped/ShareFriendsMappedMock.ts';
import { ShareTitlesMappedMock } from '$mocks/data/shares/mapped/ShareTitlesMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toFriendLine } from './toFriendLine.ts';

const NOW = new Date('2024-12-06T21:42:00.000Z');

const friendAt = (lastSharedAt: Date | null): ShareFriend => {
  const [friend] = ShareFriendsMappedMock;
  if (!friend) throw new Error('No friend in the mock');

  return { ...friend, lastSharedAt };
};

const lineOf = (friend: ShareFriend) =>
  toFriendLine({
    friend,
    titles: ShareTitlesMappedMock,
    now: NOW,
    locale: 'en',
  });

describe('toFriendLine', () => {
  it('should name the title the friend sent last', () => {
    expect(lineOf(friendAt(new Date('2024-12-06T18:42:00.000Z')))).toEqual({
      text: 'Sent you Dune',
      time: '3h ago',
    });
  });

  it('should add the episode number', () => {
    expect(lineOf(friendAt(new Date('2024-12-01T19:30:00.000Z'))).text).toBe(
      'Sent you The Bear S3 • E1',
    );
  });

  it('should only give the time when the last share is not a received title', () => {
    const line = lineOf(friendAt(new Date('2024-12-04T21:42:00.000Z')));

    expect(line.text).toMatch(/^Last shared /);
    expect(line.time).toBeNull();
  });

  it('should not name a title sent by somebody else at the same time', () => {
    const friend = friendAt(new Date('2024-12-06T18:42:00.000Z'));
    const stranger = { ...friend, user: { ...friend.user, id: -1 } };

    expect(lineOf(stranger).text).toMatch(/^Last shared /);
  });

  it('should say so when nothing was shared yet', () => {
    expect(lineOf(friendAt(null))).toEqual({
      text: 'Nothing shared yet',
      time: null,
    });
  });
});
