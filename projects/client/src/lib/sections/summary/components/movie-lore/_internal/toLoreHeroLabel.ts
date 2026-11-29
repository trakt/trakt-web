import * as m from '$lib/features/i18n/messages.ts';
import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import { toEarlierTitlesLabel } from '../toEarlierTitlesLabel.ts';
import { toLoreKindLabel } from './toLoreKindLabel.ts';

export function toLoreHeroLabel({
  kind,
  ...earlierTitles
}: Pick<MovieLore, 'kind' | 'earlier' | 'watchFirst' | 'previouslyShows'>) {
  const kindLabel = toLoreKindLabel(kind);
  const earlierLabel = toEarlierTitlesLabel(earlierTitles);

  if (!earlierLabel) {
    return kindLabel;
  }

  return m.text_recap_meta_pair({
    first: kindLabel,
    second: earlierLabel,
  });
}
