import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';
import type {
  MediaCredit,
  MediaCredits,
} from '$lib/requests/models/MediaCredits.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';

type ToDepartmentCreditsProps = {
  movies: MediaCredits | Nil;
  shows: MediaCredits | Nil;
  department: CrewPosition;
};

/** One credit per title for a department, movies and shows together. */
export function toDepartmentCredits({
  movies,
  shows,
  department,
}: ToDepartmentCreditsProps): MediaCredit[] {
  return dedupe(
    (credit) => credit.media.key,
    [...(movies?.get(department) ?? []), ...(shows?.get(department) ?? [])],
  );
}
