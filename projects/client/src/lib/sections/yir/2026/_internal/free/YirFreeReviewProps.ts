import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import type { FreeYearReview } from './FreeYearReview.ts';

export type YirFreeReviewProps = {
  review: FreeYearReview | null;
  year: number;
  profile: UserProfile | null;
};
