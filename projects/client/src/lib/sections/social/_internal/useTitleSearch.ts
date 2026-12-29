import { createBulkMediaIntl } from '$lib/features/intl-overlay/createBulkMediaIntl.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { ensureFreshSearchKeys } from '$lib/features/search/ensureFreshSearchKeys.ts';
import { useSearchConfig } from '$lib/features/search/useSearchConfig.ts';
import { searchMediaQuery } from '$lib/requests/queries/search/searchMediaQuery.ts';
import { time } from '$lib/utils/timing/time.ts';
import {
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  from,
  map,
  type Observable,
  startWith,
  switchMap,
} from 'rxjs';
import type { SendableTitle } from './SendableTitle.ts';
import { toSendableTitle } from './toSendableTitle.ts';

const RESULTS_LIMIT = 12;
const QUERY_DEBOUNCE = time.seconds(0.25);

export function useTitleSearch(term$: Observable<string>) {
  const config = useSearchConfig();
  const { operator, intlLoading$ } = createBulkMediaIntl<SendableTitle>();

  const toOptions = (query: string, freshConfig: TypesenseConfig) => ({
    ...searchMediaQuery({
      query,
      config: freshConfig,
      limit: RESULTS_LIMIT,
      exact: false,
    }),
    enabled: query.length > 0,
  });

  const query = useQuery(
    term$.pipe(
      debounceTime(QUERY_DEBOUNCE),
      distinctUntilChanged(),
      switchMap((term) =>
        from(ensureFreshSearchKeys(config)).pipe(
          map((freshConfig) => toOptions(term, freshConfig)),
        ),
      ),
      startWith(toOptions('', config.value)),
    ),
  );

  return {
    results: query.pipe(
      map(({ data }) => (data?.items ?? []).map(toSendableTitle)),
      operator,
    ),
    isLoading: combineLatest([query, intlLoading$]).pipe(
      map(([{ isPending }, isTranslating]) => isPending || isTranslating),
    ),
    isError: query.pipe(map(({ isLoadingError }) => isLoadingError)),
  };
}
