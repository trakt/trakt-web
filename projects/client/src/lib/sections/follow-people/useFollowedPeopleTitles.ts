import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import { map, of, shareReplay, switchMap } from 'rxjs';
import {
  type FollowedTitlesState,
  useLocalizedFollowedTitles,
} from './_internal/useLocalizedFollowedTitles.ts';
import { useCanFollowPeople } from './useCanFollowPeople.ts';

const NOTHING: FollowedTitlesState = { titles: [], isLoading: false };

export function useFollowedPeopleTitles({ type }: { type: DiscoverMode }) {
  const followedTitles = useLocalizedFollowedTitles();

  return useCanFollowPeople().pipe(
    switchMap(($canFollow) => {
      if (!$canFollow) return of(NOTHING);

      return followedTitles.pipe(
        map(({ titles, isLoading }) => ({
          titles: titles.filter(
            ({ media }) => type === 'media' || media.type === type,
          ),
          isLoading,
        })),
      );
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
}
