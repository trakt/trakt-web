import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

export type WatchWithPickerRowProps = {
  friend: UserProfile;
  isSelected: boolean;
  isDisabled: boolean;
  onToggle: () => void;
};
