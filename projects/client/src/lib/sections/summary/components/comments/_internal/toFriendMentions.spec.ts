import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toFriendMentions } from './toFriendMentions.ts';

describe('util: toFriendMentions', () => {
  it('should tag a friend by username and link to their profile', () => {
    expect(toFriendMentions([UserProfileHarryMappedMock])).toEqual([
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
      const [first] = toFriendMentions([
        { ...UserProfileHarryMappedMock, username },
      ]);

      expect(first?.name).toBe('@harry_du_bois');
    },
  );

  it('should leave out deleted accounts and accounts without a slug', () => {
    expect(
      toFriendMentions([
        { ...UserProfileHarryMappedMock, isDeleted: true },
        { ...UserProfileHarryMappedMock, slug: null },
      ]),
    ).toEqual([]);
  });
});
