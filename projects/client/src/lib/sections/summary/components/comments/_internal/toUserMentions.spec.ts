import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toUserMentions } from './toUserMentions.ts';

describe('util: toUserMentions', () => {
  it('should tag a user by username and link to their profile', () => {
    expect(
      toUserMentions({ users: [UserProfileHarryMappedMock], group: 'friends' }),
    ).toEqual([
      {
        name: '@harrier_dubois',
        href: 'https://app.trakt.tv/profile/harry_du_bois',
        detail: 'Harry Du Bois',
        imageUrl: UserProfileHarryMappedMock.avatar.url,
        searchText: '@harrier_dubois harrier_dubois Harry Du Bois',
        group: 'friends',
      },
    ]);
  });

  it.each(['harry du bois', 'härry', 'harry.'])(
    'should tag by slug when the username is "%s"',
    (username) => {
      const [first] = toUserMentions({
        users: [{ ...UserProfileHarryMappedMock, username }],
        group: 'friends',
      });

      expect(first?.name).toBe('@harry_du_bois');
    },
  );

  it('should leave out deleted accounts and accounts without a slug', () => {
    expect(
      toUserMentions({
        users: [
          { ...UserProfileHarryMappedMock, isDeleted: true },
          { ...UserProfileHarryMappedMock, slug: null },
        ],
        group: 'friends',
      }),
    ).toEqual([]);
  });
});
