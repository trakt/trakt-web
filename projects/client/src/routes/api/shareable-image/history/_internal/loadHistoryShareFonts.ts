import { error } from '$lib/utils/console/print.ts';
import type { R2Bucket } from '@cloudflare/workers-types';
import { loadFallbackShareFonts } from '../../_internal/loadFallbackShareFonts.ts';
import { loadShareFonts } from '../../_internal/loadShareFonts.ts';

type LoadHistoryShareFontsProps = {
  bucket: Pick<R2Bucket, 'get'> | Nil;
};

export async function loadHistoryShareFonts({
  bucket,
}: LoadHistoryShareFontsProps) {
  const fonts = await loadShareFonts({ bucket });
  if (fonts) return fonts;

  return loadFallbackShareFonts(globalThis.fetch).catch((e: unknown) => {
    error('Failed to load fallback share fonts:', e);
    return [];
  });
}
