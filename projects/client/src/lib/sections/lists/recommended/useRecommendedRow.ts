import { hasListFilter } from './_internal/hasListFilter.ts';
import { withFollowCard } from './_internal/withFollowCard.ts';
import { useRecommendedList } from './useRecommendedList.ts';

export function useRecommendedRow(
  props: Parameters<typeof useRecommendedList>[0],
) {
  const { list, isLoading } = useRecommendedList(props);
  const isFiltered = hasListFilter(props);

  return withFollowCard({
    list,
    isLoading,
    isCardVisible: ({ isEmpty }) => !isFiltered && !isEmpty,
  });
}
