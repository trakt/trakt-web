import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';

export type PersonCredit = {
  key: string;
  name: string;
  subtitle: string;
  headshotUrl: HttpsUrl;
  position: CrewPosition;
  episodeCount?: number;
};
