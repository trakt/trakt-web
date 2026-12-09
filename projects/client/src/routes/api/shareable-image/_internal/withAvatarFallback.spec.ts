import type { ShareUser } from '$lib/features/share/models/ShareUser.ts';
import { describe, expect, it } from 'vitest';
import { withAvatarFallback } from './withAvatarFallback.ts';

const PHOTO = 'https://media.trakt.tv/users/1/avatar.webp';
const GRAVATAR = 'https://secure.gravatar.com/avatar/abc?s=256&d=404';

const user: ShareUser = {
  name: 'Harry',
  isVip: false,
  badgeLabel: null,
  avatarUrl: PHOTO,
  avatarFallback: '/placeholders/avatars/svg/03-cap.svg',
};

describe('util: withAvatarFallback', () => {
  it('should keep a photo that loaded', () => {
    const result = withAvatarFallback({ user, loaded: new Set([PHOTO]) });

    expect(result.avatarUrl).toBe(PHOTO);
  });

  it('should use the default avatar when the Gravatar fails to load', () => {
    const result = withAvatarFallback({
      user: { ...user, avatarUrl: GRAVATAR },
      loaded: new Set(),
    });

    expect(result.avatarUrl).toMatch(/^data:image\/png;base64,/);
  });

  it('should use the default avatar when the user has no photo', () => {
    const result = withAvatarFallback({
      user: { ...user, avatarUrl: null },
      loaded: new Set(),
    });

    expect(result.avatarUrl).toMatch(/^data:image\/png;base64,/);
  });

  it('should leave no avatar when nothing is available', () => {
    const result = withAvatarFallback({
      user: { ...user, avatarUrl: null, avatarFallback: null },
      loaded: new Set(),
    });

    expect(result.avatarUrl).toBeNull();
  });
});
