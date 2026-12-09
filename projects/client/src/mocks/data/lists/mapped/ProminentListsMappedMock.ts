import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { OfficialListsMappedMock } from '$mocks/data/lists/mapped/OfficialListsMappedMock.ts';

export const ProminentListsMappedMock: MediaListSummary[] =
  OfficialListsMappedMock.map((list) => ({ ...list, likeCount: 4200 }));
