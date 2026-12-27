import { SEO_ORIGIN } from '$lib/features/seo/seoOrigin.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';

export function hasFriendTag(comment: string): boolean {
  return comment.includes(`](${SEO_ORIGIN}${UrlBuilder.profile.user('')}`);
}
