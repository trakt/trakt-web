import type { YirVoice } from './YirVoice.ts';
import { yirVoiceAccessors } from './yirVoiceAccessors.ts';

export function setYirVoice(voice: YirVoice) {
  return yirVoiceAccessors.set(voice);
}
