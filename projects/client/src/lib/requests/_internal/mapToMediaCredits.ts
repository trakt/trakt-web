import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { mapToShowEntry } from '$lib/requests/_internal/mapToShowEntry.ts';
import { toCharacterPosition } from '$lib/utils/media/toCharacterPosition.ts';
import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';
import type {
  MediaCredit,
  MediaCredits,
} from '$lib/requests/models/MediaCredits.ts';
import type {
  MovieResponse,
  PeopleMovieCreditsResponse,
  PeopleShowCreditsResponse,
  ShowResponse,
} from '@trakt/api';
import type { MediaEntry } from '../models/MediaEntry.ts';

type MediaCreditsResponse =
  | PeopleMovieCreditsResponse
  | PeopleShowCreditsResponse;

type EntryResponse =
  | {
      movie: MovieResponse;
    }
  | {
      show: ShowResponse;
    };

function mapToMediaEntry(entryResponse: EntryResponse) {
  if ('movie' in entryResponse) {
    return mapToMovieEntry(entryResponse.movie);
  }

  return mapToShowEntry(entryResponse.show);
}

type CrewResponse = NonNullable<MediaCreditsResponse['crew']>;
type CrewEntry = CrewResponse[string][number];

type CastResponse = NonNullable<MediaCreditsResponse['cast']>;
type CastEntry = CastResponse[number];

function toCredit(media: MediaEntry, entry: CrewEntry | CastEntry) {
  return {
    media,
    key: media.key,
    ...('episode_count' in entry && entry.episode_count != null
      ? { episodeCount: entry.episode_count }
      : {}),
  };
}

export function mapToMediaCredits(
  response: MediaCreditsResponse,
): MediaCredits {
  const credits = new Map<CrewPosition, MediaCredit[]>();

  (response.cast ?? []).forEach((entry) => {
    const position = toCharacterPosition(entry.character);
    const entries =
      credits.get(position) ?? credits.set(position, []).get(position);
    const media = mapToMediaEntry(entry);

    entries?.push({
      ...toCredit(media, entry),
      position,
      type: 'cast',
      character: entry.character,
    });
  });

  const crewResponse = Object.entries(response.crew ?? {});
  crewResponse.forEach(([department, entries]) => {
    const position = department as CrewPosition;
    const mediaEntries = entries.map((entry: CrewEntry) => {
      const media = mapToMediaEntry(entry);
      return {
        ...toCredit(media, entry),
        position,
        type: 'crew',
        job: entry.job,
      };
    });

    const existingEntries = credits.get(position);
    credits.set(
      position,
      existingEntries ? [...existingEntries, ...mediaEntries] : mediaEntries,
    );
  });

  return credits;
}
