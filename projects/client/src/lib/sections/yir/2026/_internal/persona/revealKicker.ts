import * as m from '$lib/features/i18n/messages.ts';
import type { YirPersonaResult } from '$lib/requests/models/YirPersonaResult.ts';

export function revealKicker(
  confidence: YirPersonaResult['confidence'],
): string {
  return confidence === 'leaning'
    ? m.yir_2026_reel_and_you_lean()
    : m.yir_2026_reel_and_you_are();
}
