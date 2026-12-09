import type { MediaSocial } from '$lib/requests/models/MediaSocial.ts';
import { describe, expect, it } from 'vitest';
import { toHistoryFriend } from './toHistoryFriend.ts';
import { toWatchedFriends } from './toWatchedFriends.ts';

const social = (id: number, hasWatched = true) =>
  ({
    key: `media-social-${id}`,
    user: {
      id,
      slug: `user-${id}`,
      username: `user${id}`,
      name: {
        full: `User ${id}`,
        first: id === 3 ? '' : `User${id}`,
        last: '',
      },
    },
    ...(hasWatched ? { watched: { plays: 1 } } : {}),
  }) as unknown as MediaSocial;

describe('util: toWatchedFriends', () => {
  it('should keep only the people who watched it', () => {
    const users = toWatchedFriends([social(1), social(2, false)]);

    expect(users.map(({ id }) => id)).toEqual([1]);
  });

  it('should list a person once across the episodes of a stack', () => {
    const users = toWatchedFriends([social(1), social(2), social(1)]);

    expect(users.map(({ id }) => id)).toEqual([1, 2]);
  });
});

describe('util: toHistoryFriend', () => {
  it('should use the first name', () => {
    expect(toHistoryFriend(social(1).user)).toEqual({
      id: 1,
      name: 'User1',
      slug: 'user-1',
    });
  });

  it('should fall back to the username without a first name', () => {
    expect(toHistoryFriend(social(3).user).name).toBe('user3');
  });
});
