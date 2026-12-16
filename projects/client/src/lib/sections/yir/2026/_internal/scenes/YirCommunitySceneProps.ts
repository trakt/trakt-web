import type { YirCommunity } from '$lib/requests/models/YirDetail.ts';

export type YirCommunitySceneProps = {
  id: string;
  index: number;
  community: YirCommunity;
  year: number;
};
