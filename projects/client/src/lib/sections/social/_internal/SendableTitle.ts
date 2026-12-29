import type { MediaType } from '$lib/requests/models/MediaType.ts';

export type SendableTitle = {
  key: string;
  type: MediaType;
  id: number;
  slug: string;
  title: string;
  poster: HttpsUrl;
};
