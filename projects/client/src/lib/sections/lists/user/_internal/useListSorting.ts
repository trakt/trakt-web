import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { WatchListIntent } from '$lib/requests/models/WatchListIntent.ts';
import { useSortParams } from '$lib/sections/lists/stores/useSortParams.ts';
import { map, type Observable } from 'rxjs';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { getListUrl } from '../../components/list-summary/_internal/getListUrl.ts';
import { CLEANUP_SORT_OPTION } from '../constants/CLEANUP_SORT_OPTION.ts';
import { FOR_YOU_SORT_OPTION } from '../constants/FOR_YOU_SORT_OPTION.ts';
import {
  LIST_SORT_OPTIONS,
  WATCHLIST_SORT_OPTIONS,
} from '../constants/index.ts';
import type {
  ListUrlBuilder,
  ListUrlBuilderParams,
} from '../models/ListUrlBuilder.ts';
import type { SortBy } from '../models/SortBy.ts';
import type { SortDirection } from '../models/SortDirection.ts';
import type { Sorting } from '../models/Sorting.ts';
import { toSortDirection } from '../toSortDirection.ts';

function mapToSortBy(
  value: string | Nil,
  options: Sorting[],
): SortBy | undefined {
  const sortBy = options.find((option) => option.value === value);
  return sortBy ? sortBy.value : undefined;
}

type ListSorting = {
  current: Observable<{
    sorting: Sorting;
    sortHow: SortDirection;
  }>;
  options: Sorting[];
  lockedOptions: Sorting[];
  urlBuilder: ListUrlBuilder;
};

type UseListSortingProps =
  | {
      type: 'user-list';
      list: MediaListSummary | undefined;
      hasVipSorts?: boolean;
    }
  | {
      type: 'watchlist';
      intent: WatchListIntent;
      hasVipSorts?: boolean;
    }
  | {
      type: 'favorites';
      slug: string;
      hasVipSorts?: boolean;
    }
  | {
      type: 'progress';
      slug: string;
    };

function getDefaultSortBy(props: UseListSortingProps): SortBy | undefined {
  if (props.type === 'favorites') {
    return 'added';
  }
  return undefined;
}

function getDefaultDirection(props: UseListSortingProps): SortDirection {
  if (props.type === 'watchlist') {
    return 'desc';
  }

  if (props.type === 'favorites' || props.type === 'progress' || !props.list) {
    return 'desc';
  }

  return props.list.sortHow;
}

function getBaseSortOptions(props: UseListSortingProps) {
  if (props.type === 'watchlist') {
    return WATCHLIST_SORT_OPTIONS;
  }

  if (props.type === 'favorites') {
    return LIST_SORT_OPTIONS.filter((option) => option.value !== undefined);
  }

  return LIST_SORT_OPTIONS;
}

function getVipSortOptions(props: UseListSortingProps) {
  if (props.type === 'progress') {
    return [];
  }

  if (props.type === 'watchlist' && props.intent === 'default') {
    return [FOR_YOU_SORT_OPTION, CLEANUP_SORT_OPTION];
  }

  return [FOR_YOU_SORT_OPTION];
}

function hasVipSorts(props: UseListSortingProps) {
  return props.type !== 'progress' && Boolean(props.hasVipSorts);
}

function getLockedSortOptions(props: UseListSortingProps) {
  return hasVipSorts(props) ? [] : getVipSortOptions(props);
}

function getSortOptions(props: UseListSortingProps) {
  const vipOptions = hasVipSorts(props) ? getVipSortOptions(props) : [];

  return [...getBaseSortOptions(props), ...vipOptions];
}

export function useListSorting(props: UseListSortingProps): ListSorting {
  const options = getSortOptions(props);

  return {
    options,
    lockedOptions: getLockedSortOptions(props),
    current: useSortParams().pipe(
      map(($params) => {
        const defaultDirection = getDefaultDirection(props);
        const sortBy =
          mapToSortBy($params.sortBy, options) ?? getDefaultSortBy(props);
        const sortHow = toSortDirection($params.sortHow) ?? defaultDirection;

        const sorting = options.find((option) => option.value === sortBy);

        return {
          sorting: assertDefined(sorting, 'Expected valid sorting option'),
          sortHow,
        };
      }),
    ),
    urlBuilder: ({ sortBy, sortHow }: ListUrlBuilderParams) => {
      if (props.type === 'watchlist') {
        return getListUrl({
          type: 'watchlist',
          intent: props.intent,
          sortBy,
          sortHow,
        });
      }

      if (props.type === 'favorites') {
        return getListUrl({
          type: 'favorites',
          slug: props.slug,
          sortBy,
          sortHow,
        });
      }

      if (props.type === 'progress') {
        return getListUrl({
          type: 'progress',
          slug: props.slug,
          sortBy,
          sortHow,
        });
      }

      if (!props.list) {
        return '#';
      }

      const { list } = props;
      return getListUrl({
        type: 'user-list',
        list,
        sortBy,
        sortHow,
      });
    },
  };
}
