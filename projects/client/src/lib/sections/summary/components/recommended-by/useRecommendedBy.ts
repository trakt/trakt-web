import { useQuery } from '$lib/features/query/useQuery.ts';
import type { MediaSocialQueryTarget } from '$lib/requests/queries/media/mediaSocialQuery.ts';
import { recommendedByQuery } from '$lib/requests/queries/shares/recommendedByQuery.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { distinctUntilChanged, map, type Observable, switchMap } from 'rxjs';

function toTargetUrl(target: MediaSocialQueryTarget): string {
  switch (target.type) {
    case 'movie':
      return UrlBuilder.movie(target.slug);
    case 'show':
      return UrlBuilder.show(target.slug);
    case 'episode':
      return UrlBuilder.episode(target.slug, target.season, target.episode);
  }
}

export function useRecommendedBy(target$: Observable<MediaSocialQueryTarget>) {
  const recommendedBy = target$.pipe(
    map(toTargetUrl),
    distinctUntilChanged(),
    switchMap((url) => useQuery(recommendedByQuery({ url }))),
    map(($query) => $query.data ?? null),
  );

  return { recommendedBy };
}
