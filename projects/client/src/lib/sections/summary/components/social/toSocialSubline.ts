import * as m from '$lib/features/i18n/messages.ts';
import type { MediaSocial } from '$lib/requests/models/MediaSocial.ts';

/**
 * "5 activities · 21 plays": the Social column's line, shared with its
 * drawer, in the live Activities button's words. Friends only: the count of
 * everyone watching right now sits on the credits line instead. With nothing to
 * count, the section is there because someone shared the title, so it says that.
 */
export function toSocialSubline(entries: ReadonlyArray<MediaSocial>) {
  if (entries.length === 0) {
    return { lead: m.text_shared_with_you(), rest: null };
  }

  const lead =
    entries.length === 1
      ? m.text_activities_count_one({ count: 1 })
      : m.text_activities_count({ count: entries.length });

  const plays = entries.reduce(
    (sum, entry) => sum + (entry.watched?.plays ?? 0),
    0,
  );

  if (plays === 0) return { lead, rest: null };

  return {
    lead,
    rest:
      plays === 1
        ? m.tag_text_play({ number: plays })
        : m.text_play_count({ count: plays }),
  };
}
