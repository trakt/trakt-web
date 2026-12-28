import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

export type WatchWithResultsProps = {
  friends: ReadonlyArray<UserProfile>;
  type?: MediaType;
  pickerHref: string;
  onSettled: () => void;
};
