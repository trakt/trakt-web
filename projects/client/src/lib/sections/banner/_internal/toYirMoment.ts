import type { YirBannerRecord } from './YirBannerRecord.ts';

export type YirMoment = 'splash' | 'entry' | 'compact' | null;

type ToYirMomentProps = {
  record: YirBannerRecord | undefined;
  isInWindow: boolean;
};

export function toYirMoment({
  record,
  isInWindow,
}: ToYirMomentProps): YirMoment {
  if (!isInWindow) return null;
  if (record?.splashSeenAt == null) return 'splash';

  return record.bannerDismissedAt == null ? 'entry' : 'compact';
}
