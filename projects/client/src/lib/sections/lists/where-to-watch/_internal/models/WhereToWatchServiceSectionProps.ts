import type { CostType } from '../getMediaCost.ts';
import type { ChannelBadge } from './ChannelBadge.ts';
import type { ServiceInCountry } from './ServiceInCountry.ts';

export type WhereToWatchServiceSectionProps = {
  readonly source: string;
  readonly name: string;
  readonly via: ChannelBadge | null;
  readonly countries: ReadonlyArray<ServiceInCountry>;
  readonly costType: CostType;
  readonly initiallyExpanded?: boolean;
};
