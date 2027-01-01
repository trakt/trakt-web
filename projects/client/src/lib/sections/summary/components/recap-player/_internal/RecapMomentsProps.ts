import type { RecapMoment } from '$lib/requests/models/RecapMoment.ts';

export type RecapMomentsProps = {
  moments: ReadonlyArray<RecapMoment>;
  isEarlier?: boolean;
  onPlay: (key: string) => void;
};
