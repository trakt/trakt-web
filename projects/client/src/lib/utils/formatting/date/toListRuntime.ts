import type { AvailableLanguage } from '$lib/features/i18n/index.ts';
import { toHumanDuration } from './toHumanDuration.ts';

export function toListRuntime(minutes: number, locale: AvailableLanguage) {
  return toHumanDuration({ minutes, clampAt: 'hour' }, locale);
}
