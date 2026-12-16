import { SEASONAL_PAUSED_ATTRIBUTE } from '../constants.ts';

const pauses = new Set<symbol>();

export function pauseSeasonalTheme(): () => void {
  const pause = Symbol('seasonal-pause');
  pauses.add(pause);
  document.documentElement.setAttribute(SEASONAL_PAUSED_ATTRIBUTE, '');

  return () => {
    pauses.delete(pause);
    if (pauses.size > 0) return;

    document.documentElement.removeAttribute(SEASONAL_PAUSED_ATTRIBUTE);
  };
}
