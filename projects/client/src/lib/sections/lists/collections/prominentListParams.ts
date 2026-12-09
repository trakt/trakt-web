import type { ExploreListsOption } from './ExploreListsOption.ts';

export const prominentListParams = {
  official: { sort: 'popular', type: 'official' },
  trending: { sort: 'trending', type: 'personal' },
  popular: { sort: 'popular', type: 'personal' },
} as const satisfies Record<
  Exclude<ExploreListsOption, 'for-you'>,
  { sort: 'trending' | 'popular'; type: 'official' | 'personal' }
>;
