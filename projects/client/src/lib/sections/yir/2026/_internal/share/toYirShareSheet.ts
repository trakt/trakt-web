import * as m from '$lib/features/i18n/messages.ts';
import type { ShareSheetProps } from '$lib/features/social-hub/models/ShareSheetProps.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';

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
}: YirShareSheetParams): ShareSheetProps {
  return {
    title: m.yir_2026_share_text_named({ name, year: String(year) }),
    url: `${origin}${UrlBuilder.users(slug).yearToDate(year)}`,
    image: UrlBuilder.api.yirShareableImage({ slug, year, shape: 'og' }),
    images: hasImages
      ? [
          {
            url: UrlBuilder.api.yirShareableImage({
              slug,
              year,
              shape: 'story',
            }),
            fileName: `trakt-${year}.jpg`,
          },
        ]
      : undefined,
    source: { id: 'yir', type: 'link' },
  };
}
