import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { ShareTarget } from './ShareTarget.ts';

type ShareTargetLink = {
  url: string;
  image?: string;
};

export function toShareTargetLink(target: ShareTarget): ShareTargetLink {
  switch (target.type) {
    case 'movie':
    case 'show':
      return {
        url: UrlBuilder.media(target.type, target.slug),
        image: UrlBuilder.api
          .shareableImage(target.type, target.slug)
          .openGraph(),
      };
    case 'season':
      return { url: UrlBuilder.seasonDrawer(target.showSlug, target.season) };
    case 'episode':
      return {
        url: UrlBuilder.episode(target.showSlug, target.season, target.episode),
      };
  }
}
