import type { PersonPortrait } from './PersonPortrait.ts';
import type { PersonPortraitState } from './PersonPortraitState.ts';

type ToPersonPortraitStateProps = {
  hasContext: boolean;
  /** undefined while resolving, null when there is none. */
  portrait: PersonPortrait | null | undefined;
  isTimedOut: boolean;
};

export function toPersonPortraitState({
  hasContext,
  portrait,
  isTimedOut,
}: ToPersonPortraitStateProps): PersonPortraitState {
  if (portrait) return { status: 'ready', portrait };
  if (!hasContext) return { status: 'none' };
  if (portrait === null || isTimedOut) return { status: 'none' };

  return { status: 'pending' };
}
