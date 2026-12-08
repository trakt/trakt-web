import { featureFlagContextAccessors } from './featureFlagContextAccessors.ts';

export function getFeatureFlagContext() {
  return featureFlagContextAccessors.get();
}
