import HistoryShareCard from '$lib/features/share/HistoryShareCard.svelte';
import { hasAuthSession } from '$lib/features/auth/hasAuthSession.ts';
import { error } from '$lib/utils/console/print.ts';
import type { RequestHandler } from '@sveltejs/kit';
import { render } from 'svelte/server';
import { fetchWithoutAuthorization } from '../_internal/fetchWithoutAuthorization.ts';
import { loadImageSources } from '../_internal/loadImageSources.ts';
import { renderShareCard } from '../_internal/renderShareCard.ts';
import { loadHistoryShareFonts } from './_internal/loadHistoryShareFonts.ts';
import {
  MAX_HISTORY_SHARE_BODY_LENGTH,
  parseHistoryShareBody,
} from './_internal/parseHistoryShareBody.ts';
import { withLoadedImages } from './_internal/withLoadedImages.ts';

const NO_STORE = { 'Cache-Control': 'no-store' } as const;

export const POST: RequestHandler = async ({
  request,
  fetch,
  platform,
  locals,
}) => {
  if (!hasAuthSession(locals.oidcAuth)) {
    return new Response('Unauthorized', { status: 401, headers: NO_STORE });
  }

  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > MAX_HISTORY_SHARE_BODY_LENGTH) {
    return new Response('Payload too large', {
      status: 413,
      headers: NO_STORE,
    });
  }

  const body = parseHistoryShareBody(await request.text());

  if (!body) {
    return new Response('Invalid share card', {
      status: 400,
      headers: NO_STORE,
    });
  }

  const { data, toggles } = body;

  try {
    const [images, fonts] = await Promise.all([
      loadImageSources({
        urls: [data.imageUrl, data.user.avatarUrl],
        fetch: fetchWithoutAuthorization(fetch),
      }),
      loadHistoryShareFonts({ bucket: platform?.env?.R2_WALTER }),
    ]);

    const { body: html, head } = render(HistoryShareCard, {
      props: {
        ...toggles,
        data: withLoadedImages({
          data,
          loaded: new Set(images.map((image) => image.src)),
        }),
      },
    });

    const png = await renderShareCard({
      html: html + head,
      variant: 'story',
      fonts,
      images,
      format: 'png',
    });

    return new Response(png, {
      headers: { 'Content-Type': 'image/png', ...NO_STORE },
    });
  } catch (e) {
    error('History share image error:', e);
    return new Response('Failed to generate image', {
      status: 500,
      headers: NO_STORE,
    });
  }
};
