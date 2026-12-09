import type { MediaSocial } from '$lib/requests/models/MediaSocial.ts';
import type { HistoryFriend } from './HistoryFriend.ts';

export function toHistoryFriend(user: MediaSocial['user']): HistoryFriend {
  return {
    id: user.id,
    name: user.name.first || user.username,
    slug: user.slug,
  };
}
