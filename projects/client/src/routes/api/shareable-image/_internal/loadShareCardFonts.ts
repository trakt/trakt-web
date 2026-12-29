import { error } from '$lib/utils/console/print.ts';
import { loadFallbackShareFonts } from './loadFallbackShareFonts.ts';
import { loadShareFonts } from './loadShareFonts.ts';

export async function loadShareCardFonts(
  props: Parameters<typeof loadShareFonts>[0],
) {
  const fonts = await loadShareFonts(props);
  if (fonts) return fonts;

  return loadFallbackShareFonts(globalThis.fetch).catch((e: unknown) => {
    error('Failed to load fallback share fonts:', e);
    return [];
  });
}
