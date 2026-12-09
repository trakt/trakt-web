import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';

export type YirCrewTwin = Readonly<{
  name: string;
  avatar: { url: string } | null;
  titles: ReadonlyArray<MediaEntry>;
}>;
