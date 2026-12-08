import { discoverContextAccessors } from './discoverContextAccessors.ts';

export function getDiscoverContext() {
  return discoverContextAccessors.get();
}
