import type UserAvatar from '$lib/sections/lists/components/UserAvatar.svelte';
import type { ComponentProps } from 'svelte';

export type WatchWithAvatarsProps = {
  users: ReadonlyArray<ComponentProps<typeof UserAvatar>['user']>;
  size?: 'normal' | 'large';
  openSeats?: number;
};
