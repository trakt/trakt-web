import type { MarkAsWatchedStoreProps } from '$lib/sections/media-actions/mark-as-watched/useMarkAsWatched.ts';
import type { MediaStoreProps } from '$lib/models/MediaStoreProps.ts';
import type { OnWatchSaved } from './OnWatchSaved.ts';

export type DelightStage = {
  onWatched: (props: {
    target: MarkAsWatchedStoreProps;
    onSaved?: OnWatchSaved;
  }) => Promise<void>;
  onWatchlisted: (target: MediaStoreProps) => void;
};
