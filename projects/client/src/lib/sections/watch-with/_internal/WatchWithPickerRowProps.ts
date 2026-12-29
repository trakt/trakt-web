import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

export type WatchWithPickerRowProps = {
  friend: UserProfile;
  isSelected: boolean;
  onToggle: () => void;
};
