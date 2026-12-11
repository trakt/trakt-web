import type { YounifyConnection } from '@trakt/api';

export type YounifyConnectionWithFreeSync = YounifyConnection & {
  free_synced?: boolean | null;
};
