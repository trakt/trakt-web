import { SEASONAL_THEMES } from '../constants.ts';
import { resolveSeasonalWindow } from './resolveSeasonalWindow.ts';

export function resolveUpcomingYear(now: Date = new Date()): number {
  return resolveSeasonalWindow({ ...SEASONAL_THEMES['new-year'], now }).end
    .year;
}
