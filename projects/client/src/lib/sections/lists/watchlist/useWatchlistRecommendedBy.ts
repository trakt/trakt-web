import { useQuery } from '$lib/features/query/useQuery.ts';
import type { RecommendedBy } from '$lib/requests/models/RecommendedBy.ts';
import type { RecommendedByItem } from '$lib/requests/models/RecommendedByItem.ts';
import {
  type RecommendedByTarget,
  recommendedByItemsQuery,
} from '$lib/requests/queries/shares/recommendedByItemsQuery.ts';
import type { WatchlistedItem } from '$lib/requests/queries/users/watchlistQuery.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
  scan,
} from 'rxjs';
import { toRecommendedByKey } from './toRecommendedByKey.ts';

const NO_RECOMMENDATIONS: ReadonlyMap<string, RecommendedBy> = new Map();

type WatchlistRecommendedByProps = {
  items: Observable<WatchlistedItem[]>;
  isEnabled: Observable<boolean>;
};

function toTargets(items: WatchlistedItem[]): RecommendedByTarget[] {
  return items.flatMap((item) =>
    item.type === 'movie' || item.type === 'show'
      ? [{ type: item.type, id: item.entry.id }]
      : [],
  );
}

function toTargetsKey(targets: RecommendedByTarget[]) {
  return targets.map(toRecommendedByKey).join(',');
}

type UnseenTargets = {
  seen: ReadonlySet<string>;
  unseen: RecommendedByTarget[];
};

function toUnseenTargets(
  { seen }: UnseenTargets,
  targets: RecommendedByTarget[],
): UnseenTargets {
  const unseen = targets.filter(
    (target) => !seen.has(toRecommendedByKey(target)),
  );

  return {
    seen: new Set([...seen, ...unseen.map(toRecommendedByKey)]),
    unseen,
  };
}

function mergeRecommendations(
  byKey: ReadonlyMap<string, RecommendedBy>,
  entries: RecommendedByItem[] | undefined,
): ReadonlyMap<string, RecommendedBy> {
  const shared = (entries ?? []).filter((entry) => entry.users.length > 0);
  if (shared.length === 0) {
    return byKey;
  }

  return new Map([
    ...byKey,
    ...shared.map((entry) => [toRecommendedByKey(entry), entry] as const),
  ]);
}

export function useWatchlistRecommendedBy({
  items,
  isEnabled,
}: WatchlistRecommendedByProps): Observable<
  ReadonlyMap<string, RecommendedBy>
> {
  const targets = combineLatest([items, isEnabled]).pipe(
    map(([$items, $isEnabled]) => ($isEnabled ? toTargets($items) : [])),
    scan(toUnseenTargets, { seen: new Set<string>(), unseen: [] }),
    map(({ unseen }) => unseen),
    distinctUntilChanged((a, b) => toTargetsKey(a) === toTargetsKey(b)),
  );

  const query = useQuery(
    targets.pipe(
      map((all) => ({
        ...recommendedByItemsQuery({ items: all }),
        enabled: all.length > 0,
      })),
    ),
  );

  return query.pipe(
    scan(
      (byKey, $query) => mergeRecommendations(byKey, $query.data),
      NO_RECOMMENDATIONS,
    ),
  );
}
