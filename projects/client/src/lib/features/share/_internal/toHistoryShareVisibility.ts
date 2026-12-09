import type { HistoryShareData } from '../models/HistoryShareData.ts';
import type { HistoryShareToggles } from '../models/HistoryShareToggles.ts';

type ToHistoryShareVisibilityProps = {
  data: HistoryShareData;
  toggles: HistoryShareToggles;
};

function nonBlank(value: string | Nil): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function toHistoryShareVisibility({
  data,
  toggles,
}: ToHistoryShareVisibilityProps) {
  return {
    stars: toggles.showRating ? (data.stars ?? null) : null,
    review: toggles.showReview ? nonBlank(data.review) : null,
    note: toggles.showNote ? nonBlank(data.note) : null,
    ordinal: toggles.showRewatch ? nonBlank(data.ordinalLabel) : null,
    kicker: [
      ...data.kickerParts,
      ...(toggles.showDate && data.dateLabel ? [data.dateLabel] : []),
    ].join(' · '),
  };
}
