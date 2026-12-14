import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { YirVoice } from './YirVoice.ts';

export const yirVoiceAccessors = defineContext<YirVoice>();
