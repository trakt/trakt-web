import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import type { FreeYearReview } from './FreeYearReview.ts';

export type YirFreeProps = {
  slug: string;
  year: number;
  review: FreeYearReview | null;
  privateName?: string;
  profile: UserProfile | null;
  slurm?: string;
};
