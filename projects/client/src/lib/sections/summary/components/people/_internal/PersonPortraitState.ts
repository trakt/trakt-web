import type { PersonPortrait } from './PersonPortrait.ts';

export type PersonPortraitState =
  | { status: 'pending' }
  | { status: 'none' }
  | { status: 'ready'; portrait: PersonPortrait };
