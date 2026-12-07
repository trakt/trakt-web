import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';

export const CollaborationListsMappedMock: MediaListSummary[] = [
  {
    description: 'We made this',
    id: 5678,
    key: 'list-5678',
    likeCount: 892,
    name: 'Our collaborative list',
    slug: 'our-list',
    user: UserProfileHarryMappedMock,
    count: 1,
    posters: [],
    createdAt: new Date('2018-07-29T10:16:22.000Z'),
    updatedAt: new Date('2025-02-09T21:39:59.000Z'),
    sortBy: 'added',
    totalRuntime: 0,
    sortHow: 'asc',
    type: 'personal',
    privacy: 'public',
    staleOrigin: null,
    convertedTo: null,
  },
];
