import { createBulkIntlOverlay } from '$lib/features/intl-overlay/createBulkIntlOverlay.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { WatchTogetherTitle } from '$lib/requests/models/WatchTogetherTitle.ts';
import { watchTogetherQuery } from '$lib/requests/queries/recommendations/watchTogetherQuery.ts';
import { combineLatest, map } from 'rxjs';
import { toQueryStatus } from './toQueryStatus.ts';

export function useWatchTogether(params: {
  friendIds: ReadonlyArray<number>;
  type?: MediaType;
}) {
  const query = useQuery(watchTogetherQuery(params));

  const overlay = createBulkIntlOverlay<WatchTogetherTitle>({
    getTargets: ({ media, because }) => [
      {
        id: media.id,
        type: media.type,
        apply: (entry, title) => ({
          ...entry,
          media: { ...entry.media, title },
        }),
      },
      ...because.map(({ media: source }) => ({
        id: source.id,
        type: source.type,
        apply: (entry: WatchTogetherTitle, title: string) => ({
          ...entry,
          because: entry.because.map((reason) =>
            reason.media.id === source.id && reason.media.type === source.type
              ? { ...reason, media: { ...reason.media, title } }
              : reason,
          ),
        }),
      })),
    ],
  });

  const localized = query.pipe(
    map(({ data }) => data ?? []),
    overlay.operator,
  );

  return combineLatest([query, localized]).pipe(
    map(([result, titles]) => {
      const status = toQueryStatus(result);
      const isLocalizing =
        titles.length === 0 && (result.data?.length ?? 0) > 0;

      return {
        titles,
        status: status === 'ready' && isLocalizing ? 'loading' : status,
        retry: () => result.refetch(),
      };
    }),
  );
}
