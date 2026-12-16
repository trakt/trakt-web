import { time } from '$lib/utils/timing/time.ts';
import type { YirBannerRecord } from './YirBannerRecord.ts';

export const YIR_ENTRY_DELAY = time.hours(48);

export type YirMoment = 'splash' | 'entry' | null;

type ToYirMomentProps = {
  record: YirBannerRecord | undefined;
  now: number;
  isInWindow: boolean;
  entryDelay?: number;
};

export function toYirMoment({
  record,
  now,
  isInWindow,
  entryDelay = YIR_ENTRY_DELAY,
}: ToYirMomentProps): YirMoment {
  if (!isInWindow) return null;

  const splashSeenAt = record?.splashSeenAt;
  if (splashSeenAt == null) return 'splash';
  if (record?.bannerDismissedAt != null) return null;

  return now - splashSeenAt >= entryDelay ? 'entry' : null;
}
