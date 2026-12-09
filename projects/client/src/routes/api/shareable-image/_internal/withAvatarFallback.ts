import type { ShareUser } from '$lib/features/share/models/ShareUser.ts';
import { resolveDefaultAvatar } from './resolveDefaultAvatar.ts';

type WithAvatarFallbackProps = {
  user: ShareUser;
  loaded: ReadonlySet<string>;
};

export function withAvatarFallback({
  user,
  loaded,
}: WithAvatarFallbackProps): ShareUser {
  const { avatarUrl } = user;
  const photo = avatarUrl && loaded.has(avatarUrl) ? avatarUrl : null;

  return {
    ...user,
    avatarUrl: photo ?? resolveDefaultAvatar(user.avatarFallback),
  };
}
