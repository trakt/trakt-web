import * as m from '$lib/features/i18n/messages.ts';
import type { ChannelBadge } from './models/ChannelBadge.ts';

export function toViaLabel(badge: ChannelBadge): string {
  switch (badge) {
    case 'prime-video':
      return m.text_where_to_watch_via({ channel: 'Prime Video' });
    case 'apple-tv':
      return m.text_where_to_watch_via({ channel: 'Apple TV' });
    case 'roku':
      return m.text_where_to_watch_via({ channel: 'Roku' });
    case 'free':
      return m.text_free();
    case 'ads':
      return m.text_where_to_watch_with_ads();
  }
}
