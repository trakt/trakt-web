import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';

export type PersonEpisodesTarget = {
  slug: string;
  showSlug: string;
  position?: CrewPosition;
};
