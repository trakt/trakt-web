import type { MovieLoreResponse } from '$lib/requests/models/MovieLoreResponse.ts';
import { ShowLoreVipResponseMock } from './ShowLoreVipResponseMock.ts';

export const ShowLorePublicResponseMock: MovieLoreResponse = {
  kind: ShowLoreVipResponseMock.kind,
  setup: ShowLoreVipResponseMock.setup,
  watchFirst: ShowLoreVipResponseMock.watchFirst,
  earlier: ShowLoreVipResponseMock.earlier,
  attribution: ShowLoreVipResponseMock.attribution,
  locked: { lore: 2, previously: 2 },
};
