import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

export type SendStarterProps = {
  title: string;
  description: string;
  descriptionWithoutRatings?: string;
  friend?: UserProfile | null;
  source: string;
};
