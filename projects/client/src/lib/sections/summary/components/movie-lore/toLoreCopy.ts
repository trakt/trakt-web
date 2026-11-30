import * as m from '$lib/features/i18n/messages.ts';
import type { VipUpsellSource } from '$lib/features/upsell/models/VipUpsellSource.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import { SummaryDrawers } from '$lib/sections/summary/SummaryDrawers.ts';

type TitleMessage = (params: { title: string }) => string;

type LoreCopy = {
  drawer: SummaryDrawers;
  upsellSource: VipUpsellSource;
  noSpoilers: () => string;
  empty: () => string;
  upsell: () => string;
  spoilerTooltip: () => string;
  revealLabel: TitleMessage;
};

const LORE_COPY = {
  movie: {
    drawer: SummaryDrawers.MovieLore,
    upsellSource: 'movie-lore',
    noSpoilers: m.text_movie_lore_no_spoilers,
    empty: m.text_movie_lore_empty,
    upsell: m.text_movie_lore_upsell,
    spoilerTooltip: m.tooltip_text_movie_lore_spoils_film,
    revealLabel: m.button_label_movie_lore_show_spoiler,
  },
  show: {
    drawer: SummaryDrawers.ShowLore,
    upsellSource: 'show-lore',
    noSpoilers: m.text_show_lore_no_spoilers,
    empty: m.text_show_lore_empty,
    upsell: m.text_show_lore_upsell,
    spoilerTooltip: m.tooltip_text_movie_lore_spoils_show,
    revealLabel: m.button_label_movie_lore_show_show_spoiler,
  },
} satisfies Record<MediaType, LoreCopy>;

export function toLoreCopy(type: MediaType) {
  return LORE_COPY[type];
}
