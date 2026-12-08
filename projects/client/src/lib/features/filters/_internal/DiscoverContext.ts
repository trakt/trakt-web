import type { BehaviorSubject } from 'rxjs';

export type DiscoverContext = {
  useSeasonalFilters: BehaviorSubject<boolean>;
};
