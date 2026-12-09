import { OfficialListsResponseMock } from '$mocks/data/lists/response/OfficialListsResponseMock.ts';
import type { ProminentListResponse } from '@trakt/api';

export const ProminentListsResponseMock: ProminentListResponse[] =
  OfficialListsResponseMock.map((list) => ({
    like_count: 4200,
    comment_count: 5,
    list,
  }));
