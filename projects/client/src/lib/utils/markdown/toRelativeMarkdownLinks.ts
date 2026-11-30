import { SEO_ORIGIN } from '$lib/features/seo/seoOrigin.ts';

export function toRelativeMarkdownLinks(
  text: string,
  origin = SEO_ORIGIN,
): string {
  return text.replaceAll(`](${origin}/`, '](/');
}
