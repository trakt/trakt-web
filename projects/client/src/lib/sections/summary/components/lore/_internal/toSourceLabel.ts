import * as m from '$lib/features/i18n/messages.ts';
import type { LoreV2Source } from '$lib/requests/models/LoreV2Source.ts';

const SOURCE_LABELS = {
  book: m.text_lore_source_book,
  comic: m.text_lore_source_comic,
  game: m.text_lore_source_game,
  play: m.text_lore_source_play,
  film: m.text_lore_source_film,
  real_events: m.text_lore_source_real_events,
} satisfies Record<LoreV2Source, () => string>;

export function toSourceLabel(source: LoreV2Source | null) {
  return source ? SOURCE_LABELS[source]() : m.text_lore_source_other();
}
