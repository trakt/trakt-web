export function vibrate(pattern: number | number[]) {
  globalThis.navigator?.vibrate?.(pattern);
}
