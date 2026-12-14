import * as m from '$lib/features/i18n/messages.ts';
import type { YirPersonaResult } from '$lib/requests/models/YirPersonaResult.ts';
import type { YirVoice } from '../voice/YirVoice.ts';

type RevealKickerParams = {
  confidence: YirPersonaResult['confidence'];
  voice: YirVoice;
};

export function revealKicker({
  confidence,
  voice,
}: RevealKickerParams): string {
  const isLeaning = confidence === 'leaning';
  if (voice.isMe) {
    return isLeaning
      ? m.yir_2026_reel_and_you_lean()
      : m.yir_2026_reel_and_you_are();
  }

  return isLeaning
    ? m.yir_2026_reel_and_name_leans({ name: voice.name })
    : m.yir_2026_reel_and_name_is({ name: voice.name });
}
