import { getLocale } from '$lib/features/i18n/index.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type {
  YirHighlight,
  YirHighlightKind,
} from '$lib/requests/models/YirPersonaResult.ts';
import { toGroupedNumber } from '$lib/utils/formatting/number/toGroupedNumber.ts';
import { toUserRating } from '$lib/utils/formatting/number/toUserRating.ts';
import type { PersonaStat } from './PersonaStat.ts';

type HighlightFormat = {
  label: () => string;
  monthsLabel?: () => string;
  visitorLabel?: () => string;
  visitorMonthsLabel?: () => string;
  unit?: 'percent' | 'decimal' | 'year' | 'rating';
};

type ToPersonaStatParams = {
  highlight: YirHighlight;
  totalMonths: number | null;
  isMe?: boolean;
};

const FORMATS: Record<
  Exclude<YirHighlightKind, 'months-won'>,
  HighlightFormat
> = {
  'anime-episodes': { label: m.yir_2026_highlight_anime_episodes },
  'anime-share': {
    label: m.yir_2026_highlight_anime_share,
    monthsLabel: m.yir_2026_highlight_anime_share_months,
    unit: 'percent',
  },
  'streak-days': { label: m.yir_2026_highlight_streak_days },
  'premiere-share': {
    label: m.yir_2026_highlight_premiere_share,
    monthsLabel: m.yir_2026_highlight_premiere_share_months,
    unit: 'percent',
  },
  premieres: { label: m.yir_2026_highlight_premieres },
  'weekend-share': {
    label: m.yir_2026_highlight_weekend_share,
    monthsLabel: m.yir_2026_highlight_weekend_share_months,
    unit: 'percent',
  },
  'binge-days': { label: m.yir_2026_highlight_binge_days },
  'plays-per-day': {
    label: m.yir_2026_highlight_plays_per_day,
    unit: 'decimal',
  },
  'catalog-share': {
    label: m.yir_2026_highlight_catalog_share,
    monthsLabel: m.yir_2026_highlight_catalog_share_months,
    unit: 'percent',
  },
  rewatches: { label: m.yir_2026_highlight_rewatches },
  'top-show-episodes': {
    label: m.yir_2026_highlight_top_show_episodes,
    visitorLabel: m.yir_2026_highlight_top_show_episodes_visitor,
  },
  apps: { label: m.yir_2026_highlight_apps },
  shows: { label: m.yir_2026_highlight_shows },
  networks: { label: m.yir_2026_highlight_networks },
  'checkin-share': {
    label: m.yir_2026_highlight_checkin_share,
    unit: 'percent',
  },
  'new-releases': { label: m.yir_2026_highlight_new_releases },
  'avg-runtime': { label: m.yir_2026_highlight_avg_runtime },
  'avg-vintage': { label: m.yir_2026_highlight_avg_vintage, unit: 'year' },
  'pre-2000': { label: m.yir_2026_highlight_pre_2000 },
  ratings: { label: m.yir_2026_highlight_ratings },
  'avg-rating': { label: m.yir_2026_highlight_avg_rating, unit: 'rating' },
  'perfect-tens': { label: m.yir_2026_highlight_five_star_ratings },
  'top-show-share': {
    label: m.yir_2026_highlight_top_show_share,
    monthsLabel: m.yir_2026_highlight_top_show_share_months,
    unit: 'percent',
  },
  'genre-share': {
    label: m.yir_2026_highlight_genre_share,
    monthsLabel: m.yir_2026_highlight_genre_share_months,
    visitorLabel: m.yir_2026_highlight_genre_share_visitor,
    visitorMonthsLabel: m.yir_2026_highlight_genre_share_months_visitor,
    unit: 'percent',
  },
  movies: { label: m.yir_2026_highlight_movies },
  plays: { label: m.yir_2026_highlight_plays },
  'personas-in-range': { label: m.yir_2026_highlight_personas_in_range },
};

function formatValue(value: number, unit: HighlightFormat['unit']) {
  const locale = getLocale();

  switch (unit) {
    case 'percent':
      return `${toGroupedNumber(value, locale)}%`;
    case 'decimal':
      return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(
        value,
      );
    case 'year':
      return String(value);
    case 'rating':
      return toUserRating(value, locale);
    default:
      return toGroupedNumber(value, locale);
  }
}

export function toPersonaStat({
  highlight: { kind, value },
  totalMonths,
  isMe = true,
}: ToPersonaStatParams): PersonaStat {
  if (kind === 'months-won') {
    return {
      key: kind,
      value: formatValue(value, undefined),
      label: m.yir_2026_highlight_months_won({
        total: String(totalMonths ?? value),
      }),
    };
  }

  const format = FORMATS[kind];
  const isPerMonth = totalMonths != null && format.monthsLabel != null;
  const ownLabel = isPerMonth ? format.monthsLabel : format.label;
  const visitorLabel = isPerMonth
    ? format.visitorMonthsLabel
    : format.visitorLabel;
  const label = (isMe ? null : visitorLabel) ?? ownLabel ?? format.label;

  return {
    key: kind,
    value: formatValue(value, format.unit),
    label: label(),
  };
}
