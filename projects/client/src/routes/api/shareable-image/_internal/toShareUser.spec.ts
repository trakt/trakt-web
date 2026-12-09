import { toAvatar } from '$lib/utils/avatar/toAvatar.ts';
import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toShareUser } from './toShareUser.ts';

const toProfile = (url: string | null) => ({
  ...UserProfileHarryMappedMock,
  avatar: toAvatar({ slug: 'harry', username: 'harry', url }),
});

describe('util: toShareUser', () => {
  it('should carry the photo and the default avatar to fall back on', () => {
    const url = 'https://media.trakt.tv/users/1/avatar.webp';
    const user = toShareUser(toProfile(url));

    expect(user.avatarUrl).toBe(url);
    expect(user.avatarFallback).toBe(
      '/placeholders/avatars/svg/02-bun-headphones.svg',
    );
  });

  it('should have no photo url when the user has none', () => {
    expect(toShareUser(toProfile(null)).avatarUrl).toBeNull();
  });
});
