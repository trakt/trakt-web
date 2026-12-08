import { decodeImage } from '$lib/features/theme/utils/decodeImage.ts';
import { loadLatinFont } from '$lib/features/theme/utils/loadLatinFont.ts';
import titleFontUrl from './assets/playfair-display-italic-700-latin.woff2';
import squareLargeUrl from './assets/christmas-square-2x.webp';
import squareFrontUrl from './assets/christmas-square-front.webp';
import squareUrl from './assets/christmas-square.webp';
import treeDarkUrl from './assets/christmas-tree-dark.webp';
import sleighUrl from './assets/christmas-sleigh.webp';

const CHRISTMAS_TITLE_FONT = 'Trakt Christmas Display';

export function preloadChristmasAssets(): Promise<void> {
  const isHighDensity = globalThis.devicePixelRatio > 1;
  const sources = [
    isHighDensity ? squareLargeUrl : squareUrl,
    treeDarkUrl,
    squareFrontUrl,
    sleighUrl,
  ];

  return Promise.all([
    ...sources.map(decodeImage),
    loadLatinFont({
      family: CHRISTMAS_TITLE_FONT,
      url: titleFontUrl,
      descriptors: { style: 'italic', weight: '700' },
    }),
  ]).then(() => undefined);
}
