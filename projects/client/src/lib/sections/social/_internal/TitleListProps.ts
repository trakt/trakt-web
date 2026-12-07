import type { ShareTitle } from '$lib/requests/models/ShareTitle.ts';

export type TitleListProps = {
  titles: ReadonlyArray<ShareTitle>;
  isLoading: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
};
