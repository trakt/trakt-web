import { parseWatchWithParams } from '$lib/sections/watch-with/parseWatchWithParams.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => {
  const { watching, picked, type } = parseWatchWithParams(url.searchParams);

  redirect(301, UrlBuilder.social.watchWith({ with: watching, picked, type }));
};
