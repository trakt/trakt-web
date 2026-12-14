import type { YirVoice } from './YirVoice.ts';
import { yirVoiceAccessors } from './yirVoiceAccessors.ts';

const OWNER_VOICE: YirVoice = { isMe: true, name: '' };

export function getYirVoice(): YirVoice {
  return yirVoiceAccessors.find() ?? OWNER_VOICE;
}
