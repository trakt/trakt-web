import { hasListFilter } from './_internal/hasListFilter.ts';
import { withFollowCard } from './_internal/withFollowCard.ts';
import { useAnticipatedRecommendedList } from './useAnticipatedRecommendedList.ts';

export function useComingSoonRow(
  props: Parameters<typeof useAnticipatedRecommendedList>[0],
) {
  const { list, isLoading } = useAnticipatedRecommendedList(props);
  const isFiltered = hasListFilter(props);

  return withFollowCard({
    list,
    isLoading,
    isCardVisible: ({ isEmpty, isLoading }) =>
      !isFiltered && !(isLoading && isEmpty),
  });
}
