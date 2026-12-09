import type { ChannelBadge } from './ChannelBadge.ts';
import type { ServiceInCountry } from './ServiceInCountry.ts';

export type CountryViewElsewhereRow = {
  readonly key: string;
  readonly source: string;
  readonly name: string;
  readonly via: ChannelBadge | null;
  readonly countries: ReadonlyArray<ServiceInCountry>;
};
