import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

export type WatchWithPickerProps = {
  friends: ReadonlyArray<UserProfile>;
  selectedIds: ReadonlyArray<number>;
  isLoading: boolean;
  onToggle: (friend: UserProfile) => void;
};
