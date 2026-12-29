import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

export type SendTitleDrawerProps = {
  friend?: UserProfile | null;
  sharedKeys?: ReadonlySet<string>;
  source: string;
  onClose: () => void;
};
