import { browser } from '$app/environment';

export function canShareImageFile(file: File): boolean {
  return browser && Boolean(navigator.canShare?.({ files: [file] }));
}
