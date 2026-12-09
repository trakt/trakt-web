import * as m from '$lib/features/i18n/messages.ts';
import { languageTag } from '$lib/features/i18n/index.ts';
import { toHumanDuration } from '$lib/utils/formatting/date/toHumanDuration.ts';
import type { PlaySummary } from './models/PlaySummary.ts';

function toPlayCountLabel(plays: number) {
  return plays === 1
    ? m.text_history_play_count_one({ count: plays })
    : m.text_history_play_count_other({ count: plays });
}

export function toPlaysSummaryLabel({ plays, minutes }: PlaySummary): string {
  const count = toPlayCountLabel(plays);
  if (minutes <= 0) return count;

  return m.text_history_plays_summary({
    plays: count,
    duration: toHumanDuration({ minutes }, languageTag()),
  });
}
