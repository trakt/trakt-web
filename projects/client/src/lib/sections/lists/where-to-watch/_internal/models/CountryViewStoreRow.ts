import type { StreamOnDemand } from '$lib/requests/models/StreamingServiceOptions.ts';

export type CountryViewStoreRow = {
  readonly key: string;
  readonly source: string;
  readonly name: string;
  readonly is4k: boolean;
  readonly service: StreamOnDemand;
  readonly country: string;
  readonly countryName: string;
  readonly currency: string | null;
  readonly rent: number | null;
  readonly buy: number | null;
  readonly reach: number;
};
