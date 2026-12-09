import { useQuery } from '$lib/features/query/useQuery.ts';
import { streamingSourcesQuery } from '$lib/requests/queries/services/streamingSourcesQuery.ts';
import { map, type Observable } from 'rxjs';
import type { ChannelBadge } from './models/ChannelBadge.ts';
import { toChannelBadge } from './toChannelBadge.ts';

export function useStreamingServiceChannels(): Observable<
  ReadonlyMap<string, ChannelBadge>
> {
  const query = useQuery(streamingSourcesQuery({}));

  return query.pipe(
    map(($query) => {
      const sources = Array.from($query.data?.values() ?? []).flat();

      return new Map(
        sources.flatMap((source) => {
          const badge = toChannelBadge(source.channelLogoUrl);
          return badge ? [[source.source, badge] as const] : [];
        }),
      );
    }),
  );
}
