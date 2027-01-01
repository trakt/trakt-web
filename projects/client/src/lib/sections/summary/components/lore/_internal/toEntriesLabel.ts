import * as m from '$lib/features/i18n/messages.ts';
import { toPluralMessage } from '$lib/utils/formatting/string/toPluralMessage.ts';

export function toEntriesLabel(count: number) {
  return toPluralMessage(
    count,
    m.text_lore_entries_one,
    m.text_lore_entries_other,
  );
}
