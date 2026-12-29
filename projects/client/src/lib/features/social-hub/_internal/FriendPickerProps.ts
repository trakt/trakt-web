import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

export type FriendPickerProps = {
  friends: ReadonlyArray<UserProfile>;
  selectedIds: ReadonlyArray<number>;
  seenIds: ReadonlySet<number>;
  isLoading: boolean;
  isDisabled: boolean;
  isAtMax: boolean;
  onToggle: (friend: UserProfile) => void;
};
