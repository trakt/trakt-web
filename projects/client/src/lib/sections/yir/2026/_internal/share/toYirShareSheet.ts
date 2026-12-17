import * as m from '$lib/features/i18n/messages.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { YirShareSheet } from './YirShareSheet.ts';

type YirShareSheetParams = {
  slug: string;
  name: string;
  year: number;
  origin: string;
  hasImages: boolean;
  isPrivate: boolean;
  slurm?: string;
};

export function toYirShareSheet({
  slug,
  name,
  year,
  origin,
  hasImages,
  isPrivate,
  slurm,
}: YirShareSheetParams): YirShareSheet {
  return {
    title: m.yir_2026_share_text_named({ name, year: String(year) }),
    url: `${origin}${UrlBuilder.users(slug).yearToDate(year)}`,
    image: UrlBuilder.api.yirShareableImage({ slug, year, shape: 'og' }),
    isPrivate,
    images: hasImages
      ? [
          {
            format: 'feed',
            url: UrlBuilder.api.yirShareableImage({
              slug,
              year,
              shape: 'cover',
              slurm,
            }),
            fileName: `trakt-${year}-feed.jpg`,
          },
          {
            format: 'story',
            url: UrlBuilder.api.yirShareableImage({
              slug,
              year,
              shape: 'story',
              slurm,
            }),
            fileName: `trakt-${year}-story.jpg`,
          },
        ]
      : [],
  };
}
