import type { RecommendedByItem } from '$lib/requests/models/RecommendedByItem.ts';
import { RecommendedByMappedMock } from './RecommendedByMappedMock.ts';

export const RecommendedByItemsMappedMock: RecommendedByItem[] = [
  { type: 'movie', id: 1, ...RecommendedByMappedMock },
  { type: 'show', id: 2, ...RecommendedByMappedMock, otherCount: 0 },
];
