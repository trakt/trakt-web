import type { ShareType } from '$lib/features/share/models/ShareType.ts';
import { error } from '$lib/utils/console/print.ts';
import { NOOP_FN } from '$lib/utils/constants.ts';
import { IS_DEV } from '$lib/utils/env/index.ts';
import type { RequestEvent } from '@sveltejs/kit';
import type { FontDetails, ImageSource } from '@takumi-rs/wasm';
import { createServerTiming } from './createServerTiming.ts';
import { fetchWithoutAuthorization } from './fetchWithoutAuthorization.ts';
import { fetchWithUserAgent } from './fetchWithUserAgent.ts';
import { loadFallbackShareFonts } from './loadFallbackShareFonts.ts';
import { loadShareFonts } from './loadShareFonts.ts';
import { renderShareCard } from './renderShareCard.ts';

type ServerTiming = ReturnType<typeof createServerTiming>;

const PRIVATE_CACHE = 'private, no-store';

type ShareCardInput = {
  html: string;
  images: ImageSource[];
  fonts?: ReadonlyArray<FontDetails>;
  isComplete?: boolean;
};

type ShareStepProps<T> = {
  data: T;
  timing: ServerTiming;
};

type RespondWithShareImageProps<T> = {
  event: Pick<RequestEvent, 'request' | 'url' | 'fetch' | 'platform'>;
  shareType: ShareType;
  imagePath: string | null | ((data: T) => Promise<string>);
  cacheControl: string;
  isFresh?: (cachedAt: Date) => boolean;
  toRedirect?: (data: T) => string | null;
  isPrivate?: (data: T) => boolean;
  loadData: (props: {
    fetch: typeof globalThis.fetch;
    timing: ServerTiming;
  }) => Promise<T | null>;
  prepare: (props: ShareStepProps<T>) => Promise<ShareCardInput | null>;
};

export async function respondWithShareImage<T>({
  event,
  shareType,
  imagePath,
  cacheControl,
  isFresh,
  toRedirect,
  isPrivate,
  loadData,
  prepare,
}: RespondWithShareImageProps<T>): Promise<Response> {
  const { request, url, fetch, platform } = event;

  if (!IS_DEV && !platform?.env?.R2_WALTER) {
    return new Response('Server configuration error', { status: 500 });
  }

  const toImageHeaders = (control: string) => ({
    'Content-Type': 'image/jpeg',
    'Cache-Control': control,
  });

  const timing = createServerTiming();
  const isTimed = url.searchParams.get('timing') === 'true';
  const responseHeaders = (control = cacheControl) =>
    isTimed
      ? { ...toImageHeaders(control), 'Server-Timing': timing.toHeader() }
      : toImageHeaders(control);

  const bucket = !IS_DEV && imagePath ? platform?.env?.R2_WALTER : null;

  const readCachedImage = async (path: string) => {
    if (!bucket) return null;

    const cachedImage = await timing.measure('cache', () => bucket.get(path));
    if (!cachedImage) return null;

    const cachedAt = new Date(cachedImage.customMetadata?.cachedAt ?? '');
    if (isFresh && !isFresh(cachedAt)) {
      await cachedImage.body.cancel();
      return null;
    }

    /*
      Cast needed due to structural mismatch between Cloudflare's ReadableStream
      and the DOM ReadableStream, they're the same at runtime.
    */
    return new Response(cachedImage.body as unknown as BodyInit, {
      headers: responseHeaders(),
    });
  };

  const cachedByPath =
    typeof imagePath === 'string' ? await readCachedImage(imagePath) : null;
  if (cachedByPath) return cachedByPath;

  const loadFonts = () =>
    timing.measure(
      'fonts',
      async () =>
        (await loadShareFonts({ bucket: platform?.env?.R2_WALTER })) ??
        (await loadFallbackShareFonts(globalThis.fetch).catch((e: unknown) => {
          error('Failed to load fallback share fonts:', e);
          return [];
        })),
    );

  const earlyFontsRequest =
    typeof imagePath === 'function' ? null : loadFonts();
  earlyFontsRequest?.catch(NOOP_FN);

  const data = await timing.measure('data', () =>
    loadData({
      fetch: fetchWithoutAuthorization(
        fetchWithUserAgent({
          userAgent: request.headers.get('user-agent'),
          fetch,
        }),
      ),
      timing,
    }).catch(() => null),
  );

  if (!data) {
    return new Response('Data not found', { status: 404 });
  }

  const redirectUrl = toRedirect?.(data);
  if (redirectUrl) {
    return new Response(null, {
      status: 302,
      headers: { Location: redirectUrl },
    });
  }

  const isPrivateImage = isPrivate?.(data) ?? false;
  const resolvedPath = isPrivateImage
    ? null
    : typeof imagePath === 'function'
      ? await imagePath(data)
      : imagePath;

  const cachedByData =
    typeof imagePath === 'function' && resolvedPath
      ? await readCachedImage(resolvedPath)
      : null;
  if (cachedByData) return cachedByData;

  const fonts = await (earlyFontsRequest ?? loadFonts());

  const toBuffer = async (input: ShareCardInput | null) => {
    if (!input) return null;

    const { html, images, isComplete = true } = input;

    return {
      buffer: await renderShareCard({
        html,
        variant: shareType,
        fonts: [...fonts, ...(input.fonts ?? [])],
        images,
        debug: IS_DEV && url.searchParams.get('debug') === 'true',
      }),
      isComplete,
    };
  };

  try {
    const rendered = await prepare({ data, timing }).then(toBuffer);

    if (!rendered) {
      return new Response('Data not found', { status: 404 });
    }

    const { buffer, isComplete } = rendered;

    if (bucket && resolvedPath && isComplete) {
      const cached = bucket
        .put(resolvedPath, buffer, {
          httpMetadata: { contentType: 'image/jpeg' },
          customMetadata: { cachedAt: new Date().toISOString() },
        })
        .catch((e: unknown) => error('Failed to cache image in R2:', e));

      if (platform?.context) {
        platform.context.waitUntil(cached);
      } else {
        await cached;
      }
    }

    return new Response(buffer, {
      headers: responseHeaders(isPrivateImage ? PRIVATE_CACHE : cacheControl),
    });
  } catch (e) {
    error('ImageResponse error:', e);
    return new Response('Failed to generate image', { status: 500 });
  }
}
