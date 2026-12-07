import type { RecommendedByItemsResponseInput } from '$lib/requests/queries/shares/recommendedByItemsQuery.ts';
import { RecommendedByResponseMock } from './RecommendedByResponseMock.ts';

export const RecommendedByItemsResponseMock: RecommendedByItemsResponseInput = {
  items: [
    { type: 'movie', id: 1, ...RecommendedByResponseMock },
    {
      type: 'show',
      id: 2,
      users: RecommendedByResponseMock.users,
      other_count: 0,
    },
  ],
};
