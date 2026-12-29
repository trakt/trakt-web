import * as m from '$lib/features/i18n/messages.ts';
import type { ShareTarget } from '$lib/requests/models/ShareTarget.ts';
import { toMediaImageUrl } from '$lib/utils/url/toMediaImageUrl.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { ShareTargetView } from './ShareTargetView.ts';

const toYear = (year: number | null) => (year == null ? null : String(year));

export function toShareTargetView(target: ShareTarget): ShareTargetView {
  switch (target.type) {
    case 'movie':
      return {
        kind: 'movie',
        tag: m.tag_text_share_kind_movie(),
        title: target.title ?? target.slug,
        subtitle: toYear(target.year),
        href: UrlBuilder.movie(target.slug),
        image: toMediaImageUrl({
          type: 'movies',
          id: target.id,
          slot: 'poster',
          size: 'medium',
        }),
      };
    case 'show':
      return {
        kind: 'show',
        tag: m.tag_text_share_kind_show(),
        title: target.title ?? target.slug,
        subtitle: toYear(target.year),
        href: UrlBuilder.show(target.slug),
        image: toMediaImageUrl({
          type: 'shows',
          id: target.id,
          slot: 'poster',
          size: 'medium',
        }),
      };
    case 'season':
      return {
        kind: 'season',
        tag: m.tag_text_share_kind_season(),
        title: target.show.title ?? target.show.slug,
        subtitle:
          target.number == null
            ? null
            : m.text_season_number({ number: target.number }),
        href:
          target.number == null
            ? UrlBuilder.show(target.show.slug)
            : UrlBuilder.season(target.show.slug, target.number),
        image: toMediaImageUrl({
          type: 'shows',
          id: target.show.id,
          slot: 'poster',
          size: 'medium',
        }),
      };
    case 'episode':
      return {
        kind: 'episode',
        tag: m.tag_text_share_kind_episode(),
        title: target.show.title ?? target.show.slug,
        subtitle: m.text_season_episode_number({
          season: target.season,
          number: target.number,
        }),
        href: UrlBuilder.episode(
          target.show.slug,
          target.season,
          target.number,
        ),
        image: toMediaImageUrl({
          type: 'shows',
          id: target.show.id,
          slot: 'poster',
          size: 'medium',
        }),
      };
    case 'person':
      return {
        kind: 'person',
        tag: m.tag_text_share_kind_person(),
        title: target.name ?? target.slug,
        subtitle: null,
        href: UrlBuilder.people(target.slug),
        image: toMediaImageUrl({
          type: 'people',
          id: target.id,
          slot: 'headshot',
          size: 'medium',
        }),
      };
    case 'list':
      return {
        kind: 'list',
        tag: m.tag_text_share_kind_list(),
        title: target.name ?? target.slug,
        subtitle: null,
        href:
          target.ownerSlug == null
            ? UrlBuilder.lists.official(target.slug)
            : UrlBuilder.users(target.ownerSlug).lists(target.slug),
        image: null,
      };
  }
}
