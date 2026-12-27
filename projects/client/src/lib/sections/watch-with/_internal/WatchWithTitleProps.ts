import type { WatchTogetherTitle } from '$lib/requests/models/WatchTogetherTitle.ts';

export type WatchWithTitleProps = {
  media: WatchTogetherTitle['media'];
  reason: string;
  onSelect: () => void;
};
