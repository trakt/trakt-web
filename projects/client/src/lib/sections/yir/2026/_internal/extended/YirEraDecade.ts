import type { YirEra } from './YirEra.ts';

export type YirEraDecade = Readonly<{
  /** First year of the decade, e.g. 1960. */
  decade: number;
  count: number;
  titles: YirEra['years'][number]['titles'];
}>;
