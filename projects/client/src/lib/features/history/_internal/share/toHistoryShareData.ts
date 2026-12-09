import * as m from '$lib/features/i18n/messages.ts';
import type { HistoryShareData } from '$lib/features/share/models/HistoryShareData.ts';
import { toUserTier } from '$lib/features/vip-veteran/toUserTier.ts';
import type { TieredUser } from '$lib/features/vip-veteran/TieredUser.ts';
import type { AvailableLocale } from '$lib/features/i18n/index.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { toDateFnsLocale } from '$lib/utils/formatting/date/toDateFnsLocale.ts';
import { format } from 'date-fns/format';
import type { ShareReview } from './pickShareReview.ts';
import { toHistoryShareImage } from './toHistoryShareImage.ts';
import { toStarCount } from './toStarCount.ts';

type ShareCardUser = TieredUser & {
  name: string;
  avatarUrl: string | Nil;
};

type ToHistoryShareDataProps = {
  entry: HistoryEntry;
  user: ShareCardUser;
  rating: number | Nil;
  review: ShareReview | Nil;
  note: string | Nil;
  ordinalLabel: string | Nil;
  locale: AvailableLocale;
};

function toKickerParts(entry: HistoryEntry): string[] {
  if (entry.type === 'movie') {
    return [
      m.text_history_share_kind_movie(),
      ...(entry.movie.year ? [`${entry.movie.year}`] : []),
    ];
  }

  return [
    m.text_history_share_kind_episode(),
    m.text_history_share_season({ season: entry.episode.season }),
    m.text_history_share_episode({ episode: entry.episode.number }),
  ];
}

export function toHistoryShareData({
  entry,
  user,
  rating,
  review,
  note,
  ordinalLabel,
  locale,
}: ToHistoryShareDataProps): HistoryShareData {
  const image = toHistoryShareImage(entry);

  return {
    kind: entry.type,
    title: entry.type === 'movie' ? entry.movie.title : entry.episode.title,
    showTitle: entry.type === 'episode' ? entry.show.title : null,
    kickerParts: toKickerParts(entry),
    dateLabel: format(entry.watchedAt, 'MMM d', {
      locale: toDateFnsLocale(locale),
    }),
    watchedLabel: m.text_history_share_watched(),
    imageUrl: image?.url ?? null,
    imageKind: image?.kind ?? 'poster',
    stars: toStarCount(rating),
    review: review?.text,
    reviewIsSpoiler: review?.isSpoiler,
    note,
    ordinalLabel,
    user: {
      name: user.name,
      avatarUrl: user.avatarUrl,
      tier: toUserTier(user),
    },
  };
}
