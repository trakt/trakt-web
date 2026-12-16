import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  map,
  Observable,
  shareReplay,
} from 'rxjs';
import { untrack } from 'svelte';
import { z } from 'zod';
import { safeLocalStorage } from '../../utils/storage/safeStorage.ts';
import {
  SEASONAL_PAUSED_ATTRIBUTE,
  SEASONAL_SPLASH_DISMISSAL_KEY,
  SEASONAL_THEMES,
} from './constants.ts';
import type { SeasonalThemeId } from './models/SeasonalThemeId.ts';
import { buildLocalDate } from './utils/buildLocalDate.ts';
import { resolveSeasonalWindow } from './utils/resolveSeasonalWindow.ts';

const SEASONAL_THEME_ATTRIBUTE = 'data-seasonal-theme';

const DismissalSchema = z.object({
  themeId: z.string(),
  dismissedAt: z.string(),
});

function isSeasonalThemeId(value: string | null): value is SeasonalThemeId {
  return value !== null && Object.hasOwn(SEASONAL_THEMES, value);
}

function readSeasonalTheme(): SeasonalThemeId | null {
  if (document.documentElement.hasAttribute(SEASONAL_PAUSED_ATTRIBUTE)) {
    return null;
  }

  const value = document.documentElement.getAttribute(SEASONAL_THEME_ATTRIBUTE);
  return isSeasonalThemeId(value) ? value : null;
}

function getWasDismissed(themeId: SeasonalThemeId): boolean {
  try {
    const value = safeLocalStorage.getItem(SEASONAL_SPLASH_DISMISSAL_KEY);
    if (!value) return false;

    const parsed = DismissalSchema.safeParse(JSON.parse(value));
    if (!parsed.success) return false;
    if (parsed.data.themeId !== themeId) return false;

    const dismissedAt = new Date(parsed.data.dismissedAt);
    const { start, end } = resolveSeasonalWindow({
      ...SEASONAL_THEMES[themeId],
      now: new Date(),
    });

    return (
      dismissedAt >= buildLocalDate(start) && dismissedAt <= buildLocalDate(end)
    );
  } catch {
    return false;
  }
}

const activeTheme = new Observable<SeasonalThemeId | null>((subscriber) => {
  subscriber.next(null);
  if (typeof document === 'undefined') return;

  const emitTheme = () => untrack(() => subscriber.next(readSeasonalTheme()));

  queueMicrotask(emitTheme);

  const observer = new MutationObserver(emitTheme);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [SEASONAL_THEME_ATTRIBUTE, SEASONAL_PAUSED_ATTRIBUTE],
  });

  return () => observer.disconnect();
}).pipe(distinctUntilChanged(), shareReplay({ bufferSize: 1, refCount: true }));

const dismissedTheme = new BehaviorSubject<SeasonalThemeId | null>(null);

export function useSeasonalTheme() {
  return {
    activeTheme,
    hasSplashScreen: combineLatest([activeTheme, dismissedTheme]).pipe(
      map(([theme, dismissed]) => {
        if (theme === null) return false;
        if (theme === dismissed) return false;

        return !getWasDismissed(theme);
      }),
    ),
    dismissSplashScreen: (themeId: SeasonalThemeId) => {
      const dismissal = {
        themeId,
        dismissedAt: new Date().toISOString(),
      };
      safeLocalStorage.setItem(
        SEASONAL_SPLASH_DISMISSAL_KEY,
        JSON.stringify(dismissal),
      );

      dismissedTheme.next(themeId);
    },
  };
}
