import { browser } from '$app/environment';
import { redirectSignedOutOwnReview } from '$lib/features/auth/redirectSignedOutOwnReview.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent, params, url }) => {
  if (browser) return;

  const { oidcAuth } = await parent();

  redirectSignedOutOwnReview({
    user: params.user,
    hasSession: oidcAuth.hasSession,
    url,
  });
};
