import { page } from '$app/state';
import { useMedia, WellKnownMediaQuery } from '$lib/stores/css/useMedia.ts';
import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
import { combineLatest, map } from 'rxjs';
import { toWatchWithGroup } from './_internal/toWatchWithGroup.ts';
import { parseWatchWithParams } from './parseWatchWithParams.ts';
import { useFriends } from './useFriends.ts';

export function useWatchWithGroup() {
  const { friends, state } = useFriends();
  const params = fromRune(() => parseWatchWithParams(page.url.searchParams));
  const isSplit = useMedia(WellKnownMediaQuery.desktop);

  const group = combineLatest([friends, params, isSplit]).pipe(
    map(([$friends, $params, $isSplit]) =>
      toWatchWithGroup({ friends: $friends, ...$params, isSplit: $isSplit }),
    ),
  );

  return { friends, state, group };
}
