import { browser } from '$app/environment';
import { redirectSignedOutOwnReview } from '$lib/features/auth/redirectSignedOutOwnReview.ts';
import { userProfileQuery } from '$lib/requests/queries/users/userProfileQuery.ts';
import { shouldPrefetch } from '$lib/utils/requests/shouldPrefetch.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent, params, url, fetch }) => {
  if (browser) return;

  const { oidcAuth, queryClient, isBot } = await parent();

  redirectSignedOutOwnReview({
    user: params.user,
    hasSession: oidcAuth.hasSession,
    url,
  });

  if (params.user === 'me') return;
  if (!shouldPrefetch({ isBot, url })) return;

  await queryClient.prefetchQuery(
    userProfileQuery({ slug: params.user, fetch }),
  );
};
