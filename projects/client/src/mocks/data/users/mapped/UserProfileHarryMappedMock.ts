import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

export const UserProfileHarryMappedMock: UserProfile = {
  name: {
    full: 'Harry Du Bois',
    first: 'Harry',
    last: 'Du Bois',
  },
  username: 'harrier_dubois',
  id: 41152,
  key: 'user-41152',
  slug: 'harry_du_bois',
  avatar: {
    url: 'https://media.trakt.tv/images/users/014/366/083/avatars/large/disco_cop.png',
    fallback: '/placeholders/avatars/svg/10-big-beard-specs.svg',
  },
  private: false,
  isVip: true,
  isDirector: false,
  isDeleted: false,
  about: undefined,
  location: undefined,
  cover: undefined,
  joinedAt: null,
  veteran: null,
};
