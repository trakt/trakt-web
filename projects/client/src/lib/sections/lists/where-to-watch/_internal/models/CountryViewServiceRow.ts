import type { StreamingServiceOption } from '$lib/requests/models/StreamingServiceOptions.ts';
import type { ChannelBadge } from './ChannelBadge.ts';

export type CountryViewServiceRow = {
  readonly key: string;
  readonly source: string;
  readonly name: string;
  readonly via: ChannelBadge | null;
  readonly is4k: boolean;
  readonly service: StreamingServiceOption;
  readonly country: string;
  readonly countryName: string;
};
