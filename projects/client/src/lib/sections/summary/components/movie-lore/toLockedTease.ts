import * as m from '$lib/features/i18n/messages.ts';
import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import { toPluralMessage } from '$lib/utils/formatting/string/toPluralMessage.ts';

type LockedCounts = NonNullable<MovieLore['locked']>;

function toLoreCount(count: number) {
  return toPluralMessage(
    count,
    m.text_movie_lore_things_to_know_one,
    m.text_movie_lore_things_to_know_other,
  );
}

function toPreviouslyCount(count: number) {
  return toPluralMessage(
    count,
    m.text_movie_lore_previously_recapped_one,
    m.text_movie_lore_previously_recapped_other,
  );
}

export function toLockedTease({ lore, previously }: LockedCounts) {
  const [first, second] = [
    lore > 0 ? toLoreCount(lore) : null,
    previously > 0 ? toPreviouslyCount(previously) : null,
  ].filter((part) => part !== null);

  if (!first) return '';
  if (!second) return first;

  return m.text_recap_meta_pair({ first, second });
}
