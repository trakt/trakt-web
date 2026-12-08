import type { ShareThreadItem } from '$lib/requests/models/ShareThreadItem.ts';
import { differenceInCalendarDays } from 'date-fns/differenceInCalendarDays';
import type { ThreadGroup, ThreadGroupId } from './ThreadGroup.ts';

const DAYS_IN_WEEK = 7;
const GROUP_ORDER: ReadonlyArray<ThreadGroupId> = [
  'today',
  'this-week',
  'earlier',
];

function toGroupId(date: Date | null, now: Date): ThreadGroupId {
  if (date == null) return 'earlier';

  const days = differenceInCalendarDays(now, date);
  if (days <= 0) return 'today';

  return days < DAYS_IN_WEEK ? 'this-week' : 'earlier';
}

export function groupThreadItems(
  items: ReadonlyArray<ShareThreadItem>,
  now: Date,
): ReadonlyArray<ThreadGroup> {
  return GROUP_ORDER.map((id) => ({
    id,
    items: items.filter(
      ({ sentAt, openedAt }) => toGroupId(sentAt ?? openedAt, now) === id,
    ),
  })).filter(({ items: groupItems }) => groupItems.length > 0);
}
