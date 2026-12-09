import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';

export type CareerTitle = {
  key: string;
  type: MediaType;
  slug: string;
  title: string;
  year: number;
  position: CrewPosition;
};
