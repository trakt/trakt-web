import type { SeasonFinish } from './SeasonFinish.ts';

export type SeasonPrompt = SeasonFinish & {
  isQuiet: boolean;
  canRate: boolean;
};
