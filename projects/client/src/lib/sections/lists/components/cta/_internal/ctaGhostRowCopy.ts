import * as m from '$lib/features/i18n/messages.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { ListCta, MediaCta } from '../models/Cta.ts';

export type CtaGhostRowAction = {
  kind: 'browse' | 'mark-watched' | 'connect';
  text: string;
  label: string;
  href: string;
};

type CtaGhostRowCopy = {
  title: string;
  body: string;
  action: CtaGhostRowAction | null;
};

type MediaTypeCopy = Record<MediaType | 'media', () => string>;

function byMediaType(mediaType: MediaType | Nil, copy: MediaTypeCopy) {
  return copy[mediaType ?? 'media']();
}

function trendingHref(mediaType: MediaType | Nil) {
  return UrlBuilder.trending(mediaType ? { mode: mediaType } : undefined);
}

function browse(mediaType: MediaType | Nil): CtaGhostRowAction {
  return {
    kind: 'browse',
    text: byMediaType(mediaType, {
      media: m.link_text_cta_browse_titles,
      show: m.link_text_cta_browse_shows,
      movie: m.link_text_cta_browse_movies,
    }),
    label: byMediaType(mediaType, {
      media: m.link_label_cta_browse_titles,
      show: m.link_label_cta_browse_shows,
      movie: m.link_label_cta_browse_movies,
    }),
    href: trendingHref(mediaType),
  };
}

function markWatched(mediaType: MediaType | Nil): CtaGhostRowAction {
  return {
    kind: 'mark-watched',
    text: m.link_text_cta_mark_watched(),
    label: m.link_label_cta_mark_watched(),
    href: trendingHref(mediaType),
  };
}

export function ctaGhostRowCopy(cta: MediaCta | ListCta): CtaGhostRowCopy {
  switch (cta.type) {
    case 'upcoming':
      return {
        title: m.header_cta_upcoming(),
        body: byMediaType(cta.mediaType, {
          media: m.text_cta_banner_upcoming_media,
          show: m.text_cta_banner_upcoming,
          movie: m.text_cta_banner_upcoming_movies,
        }),
        action: browse(cta.mediaType),
      };
    case 'up-next':
    case 'progress':
      return {
        title: byMediaType(cta.mediaType, {
          media: m.header_cta_up_next_media,
          show: m.header_cta_up_next,
          movie: m.header_cta_up_next_movies,
        }),
        body: m.text_cta_banner_up_next(),
        action: markWatched(cta.mediaType),
      };
    case 'start-watching':
      return {
        title: m.header_cta_start_watching(),
        body: byMediaType(cta.mediaType, {
          media: m.text_cta_banner_start_watching_media,
          show: m.text_cta_banner_start_watching_shows,
          movie: m.text_cta_banner_start_watching_movies,
        }),
        action: browse(cta.mediaType),
      };
    case 'watchlist':
      return {
        title: m.header_cta_watchlist(),
        body: byMediaType(cta.mediaType, {
          media: m.text_cta_banner_watchlist,
          show: m.text_cta_banner_watchlist_shows,
          movie: m.text_cta_banner_watchlist_movies,
        }),
        action: browse(cta.mediaType),
      };
    case 'released':
      return {
        title: m.header_cta_watchlist(),
        body: m.text_cta_banner_watchlist_movies(),
        action: browse('movie'),
      };
    case 'personal-activity':
      return {
        title: m.header_cta_personal_activity(),
        body: m.text_cta_banner_personal_activity(),
        action: markWatched(null),
      };
    case 'favorites':
      return {
        title: m.header_cta_favorites(),
        body: byMediaType(cta.mediaType, {
          media: m.text_cta_banner_favorites,
          show: m.text_cta_banner_favorites_shows,
          movie: m.text_cta_banner_favorites_movies,
        }),
        action: browse(cta.mediaType),
      };
    case 'recommended':
      return {
        title: m.header_cta_recommended(),
        body: m.text_cta_banner_recommended(),
        action: markWatched(cta.mediaType),
      };
    case 'ratings':
      return {
        title: m.header_cta_ratings(),
        body: m.text_cta_banner_ratings(),
        action: markWatched(cta.mediaType),
      };
    case 'reviews':
      return {
        title: m.header_cta_reviews(),
        body: m.text_cta_banner_reviews(),
        action: browse(cta.mediaType),
      };
    case 'library':
      return {
        title: m.header_cta_library(),
        body: m.text_cta_banner_library(),
        action: {
          kind: 'connect',
          text: m.button_connect_plex(),
          label: m.button_connect_plex(),
          href: UrlBuilder.settings.sync(),
        },
      };
    case 'smart-list':
      return {
        title: m.header_cta_smart_lists(),
        body: m.text_cta_banner_smart_lists(),
        action: null,
      };
    case 'personal-list':
      return {
        title: m.header_cta_personal_lists(),
        body: m.text_cta_banner_personal_lists(),
        action: null,
      };
  }
}
