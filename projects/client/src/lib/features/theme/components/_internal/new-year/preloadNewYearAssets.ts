import { decodeImage } from '$lib/features/theme/utils/decodeImage.ts';
import { loadLatinFont } from '$lib/features/theme/utils/loadLatinFont.ts';
import clockUrl from './assets/new-year-clock.webp';
import yearFontUrl from './assets/playfair-display-400-latin.woff2';
import skylineLargeUrl from './assets/new-year-skyline-2x.webp';
import skylineUrl from './assets/new-year-skyline.webp';
import starsUrl from './assets/new-year-stars.webp';

const NEW_YEAR_DISPLAY_FONT = 'Trakt New Year Display';

export function preloadNewYearAssets(): Promise<void> {
  const isHighDensity = globalThis.devicePixelRatio > 1;

  return Promise.all([
    decodeImage(clockUrl),
    decodeImage(starsUrl),
    decodeImage(isHighDensity ? skylineLargeUrl : skylineUrl),
    loadLatinFont({
      family: NEW_YEAR_DISPLAY_FONT,
      url: yearFontUrl,
      descriptors: { weight: '400' },
    }),
  ]).then(() => undefined);
}
