import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { YirShareOwner } from './YirShareOwner.ts';

export function toYirCardImage({
  owner,
  year,
}: {
  owner: YirShareOwner;
  year: number;
}) {
  return {
    url: UrlBuilder.api.yirShareableImage({
      slug: owner.slug,
      year,
      shape: 'og',
      slurm: owner.isPrivate ? owner.slurm : undefined,
    }),
    fileName: `trakt-${year}.jpg`,
  };
}
