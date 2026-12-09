import type { MarkAsWatchedStoreProps } from './useMarkAsWatched.ts';

export type InlineTrackHost = {
  open: (request: {
    title: string;
    mediaStore: MarkAsWatchedStoreProps;
    onWatched?: () => void;
  }) => boolean;
};
