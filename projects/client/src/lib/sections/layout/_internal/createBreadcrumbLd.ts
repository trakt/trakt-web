import { SEO_ORIGIN } from '$lib/features/seo/seoOrigin.ts';
import type { Breadcrumb } from './Breadcrumb.ts';

export function createBreadcrumbLd(
  breadcrumbs: ReadonlyArray<Breadcrumb>,
): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: `${SEO_ORIGIN}${path}`,
    })),
  });
}
