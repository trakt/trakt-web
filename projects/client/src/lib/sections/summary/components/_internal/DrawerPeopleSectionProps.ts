import type { ExtendedMediaType } from '$lib/requests/models/ExtendedMediaType.ts';
import type { MediaCrew } from '$lib/requests/models/MediaCrew.ts';

export type DrawerPeopleSectionProps = {
  crew: MediaCrew;
  type: ExtendedMediaType;
  isLoading?: boolean;
};
