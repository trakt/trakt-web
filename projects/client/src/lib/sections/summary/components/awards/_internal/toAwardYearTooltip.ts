import * as m from '$lib/features/i18n/messages.ts';
import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';
import type { AwardTimelineYear } from './models/AwardTimeline.ts';
import { toAwardCategoryName } from './toAwardCategoryName.ts';

function toTitleCount(count: number) {
  if (count === 0) return [];
  return count === 1
    ? [m.text_award_timeline_year_titles_one()]
    : [m.text_award_timeline_year_titles_other({ count })];
}

function toEntryText(entry: AwardEntry) {
  const category = toAwardCategoryName(entry.category);
  const title = entry.media?.title;
  const award = title ? `${category}, ${title}` : category;

  return entry.won === true
    ? m.text_award_timeline_year_won({ award })
    : m.text_award_timeline_year_nominated({ award });
}

/** "1986 · 3 titles · Won: Best Supporting Actor, Hannah and Her Sisters" */
export function toAwardYearTooltip(year: AwardTimelineYear): string {
  return [
    String(year.year),
    ...toTitleCount(year.titleCount),
    ...year.entries.map(toEntryText),
  ].join(' · ');
}
