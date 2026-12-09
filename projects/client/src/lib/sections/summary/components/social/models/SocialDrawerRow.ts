import type { MediaSocial } from '$lib/requests/models/MediaSocial.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

export type SocialDrawerRow = {
  key: string;
  user: UserProfile;
  activity: MediaSocial | null;
  isShared: boolean;
};
