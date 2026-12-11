import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { toLoginReturnPath } from './toLoginReturnPath.ts';
import { redirect } from '@sveltejs/kit';

const REF_PARAM = 'ref';

type RedirectForAudienceParams = {
  audience: 'authenticated' | 'public';
  hasSession: boolean;
  url: URL;
};

export function redirectForAudience({
  audience,
  hasSession,
  url,
}: RedirectForAudienceParams) {
  if (audience === 'authenticated' && !hasSession) {
    const target = new URL(url);
    const ref = target.searchParams.get(REF_PARAM);
    target.searchParams.delete(REF_PARAM);

    const returnTo = toLoginReturnPath(`${target.pathname}${target.search}`);
    const landing = new URL(
      UrlBuilder.landing(returnTo ?? undefined),
      url.origin,
    );
    if (ref) landing.searchParams.set(REF_PARAM, ref);

    return redirect(307, `${landing.pathname}${landing.search}`);
  }

  if (audience === 'public' && hasSession) {
    const returnTo = toLoginReturnPath(url.searchParams.get('return_to'));
    return redirect(307, returnTo ?? `${UrlBuilder.home()}${url.search}`);
  }
}
