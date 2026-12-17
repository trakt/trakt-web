import * as m from '$lib/features/i18n/messages.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { YirShareSheet } from './YirShareSheet.ts';

type YirShareSheetParams = {
  slug: string;
  name: string;
  year: number;
  origin: string;
  hasImages: boolean;
};

export function toYirShareSheet({
  slug,
  name,
  year,
  origin,
  hasImages,
}: YirShareSheetParams): YirShareSheet {
  return {
    title: m.yir_2026_share_text_named({ name, year: String(year) }),
    url: `${origin}${UrlBuilder.users(slug).yearToDate(year)}`,
    image: UrlBuilder.api.yirShareableImage({ slug, year, shape: 'og' }),
    storyImage: hasImages
      ? {
          url: UrlBuilder.api.yirShareableImage({ slug, year, shape: 'story' }),
          fileName: `trakt-${year}.jpg`,
        }
      : undefined,
  };
}
