import type { EditSectionsApplyTracking } from '../models/EditSectionsApplyTracking.ts';

type ToEditSectionsApplyTrackingParams = {
  page: string;
  isReordered: boolean;
  isVisibilityChanged: boolean;
  isReset: boolean;
};

const yesNo = (value: boolean) => (value ? 'yes' : 'no');

export function toEditSectionsApplyTracking({
  page,
  isReordered,
  isVisibilityChanged,
  isReset,
}: ToEditSectionsApplyTrackingParams): EditSectionsApplyTracking {
  return {
    page,
    reordered: yesNo(isReordered),
    visibility: yesNo(isVisibilityChanged),
    reset: yesNo(isReset),
  };
}
