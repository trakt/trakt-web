import { WEBVIEW_PARAMS } from '$lib/utils/url/webviewParams.ts';
import { redirectForAudience } from './redirectForAudience.ts';

type RedirectSignedOutOwnReviewParams = {
  user: string;
  hasSession: boolean;
  url: URL;
};

export function redirectSignedOutOwnReview({
  user,
  hasSession,
  url,
}: RedirectSignedOutOwnReviewParams) {
  if (user !== 'me') return;
  if (url.searchParams.get(WEBVIEW_PARAMS.slurm)) return;

  redirectForAudience({ audience: 'authenticated', hasSession, url });
}
