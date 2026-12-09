import { browser } from '$app/environment';
import type { CastMember } from '$lib/requests/models/MediaCrew.ts';
import { preloadFirstImage } from '$lib/utils/image/preloadFirstImage.ts';
import {
  distinctUntilChanged,
  from,
  map,
  type Observable,
  of,
  startWith,
  switchMap,
} from 'rxjs';

const PROBE_COUNT = 3;

type RenderProbe = { title: string; urls: ReadonlyArray<string> };

const probes = new Map<string, Promise<boolean>>();
const settled = new Map<string, boolean>();

function toRenderProbe(cast: ReadonlyArray<CastMember>): RenderProbe | null {
  const portraits = cast.flatMap(({ portrait }) =>
    portrait ? [portrait] : [],
  );
  const title = portraits.at(0)?.of;
  if (!title) return null;

  return {
    title,
    urls: portraits.slice(0, PROBE_COUNT).map(({ url }) => url.thumb),
  };
}

function probeRenders({ title, urls }: RenderProbe): Promise<boolean> {
  const known = probes.get(title);
  if (known) return known;

  const probe = preloadFirstImage({ urls }).then((url) => {
    settled.set(title, url != null);
    return url != null;
  });
  probes.set(title, probe);
  return probe;
}

/**
 * Whether a cast has character renders, undefined while that is checked.
 * Portrait links are built for every cast member of a title, rendered or not,
 * and a missing render answers with no image, so the first few are loaded.
 * One answer per title, shared by the rail and its drawers.
 */
export function useHasCharacterRenders(
  cast$: Observable<ReadonlyArray<CastMember>>,
): Observable<boolean | undefined> {
  return cast$.pipe(
    map(toRenderProbe),
    distinctUntilChanged((a, b) => a?.title === b?.title),
    switchMap((probe) => {
      if (!probe) return of(false);
      if (!browser) return of(undefined);

      const known = settled.get(probe.title);
      if (known != null) return of(known);

      return from(probeRenders(probe)).pipe(startWith(undefined));
    }),
    distinctUntilChanged(),
  );
}
