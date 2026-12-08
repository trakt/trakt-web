import type { SpotlightContext } from './SpotlightContext.ts';
import { spotlightContextAccessors } from './spotlightContextAccessors.ts';

export function getSpotlightContext(): SpotlightContext {
  return spotlightContextAccessors.get();
}
