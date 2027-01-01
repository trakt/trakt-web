import type { LoreV2Chapter } from '$lib/requests/models/LoreV2.ts';

export type LoreSpoiler = Pick<LoreV2Chapter, 'reveals' | 'season'>;
