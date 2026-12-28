import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

export type WatchWithRequest = {
  key: string;
  friends: ReadonlyArray<UserProfile>;
  type?: MediaType;
};
