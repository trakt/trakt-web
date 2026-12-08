import { BehaviorSubject } from 'rxjs';
import { discoverContextAccessors } from './discoverContextAccessors.ts';

export function createDiscoverContext(useSeasonalFilters: boolean) {
  const ctx = discoverContextAccessors.provide(() => ({
    useSeasonalFilters: new BehaviorSubject(useSeasonalFilters),
  }));

  return ctx;
}
