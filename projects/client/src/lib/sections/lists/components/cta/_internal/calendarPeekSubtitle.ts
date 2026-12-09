import * as m from '$lib/features/i18n/messages.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';

export function calendarPeekSubtitle(mediaType: MediaType | undefined) {
  switch (mediaType) {
    case 'show':
      return m.text_cta_peek_timeline();
    case 'movie':
      return m.text_cta_peek_timeline_movies();
    default:
      return m.text_cta_peek_timeline_media();
  }
}
