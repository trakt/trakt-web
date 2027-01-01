import type { LoreV2 } from '$lib/requests/models/LoreV2.ts';
import type { RealityCheckVariant } from '$lib/requests/models/RealityCheckVariant.ts';

export function isCompareHidden(
  { source }: Pick<LoreV2, 'source'>,
  realityCheck: RealityCheckVariant | null | undefined,
) {
  return source === 'real_events' && realityCheck != null;
}
