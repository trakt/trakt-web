import { isApplePlatform } from './isApplePlatform.ts';

export function getModifierKeyLabel(platform: string | Nil): string {
  return isApplePlatform(platform) ? '⌘' : 'Ctrl';
}
