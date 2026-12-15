type ShouldPrefetchParams = {
  isBot: boolean;
  url: URL;
};

export const PREFETCH_SHARE_PARAM = 'share';
export const SHARE_VIA_PARAM = 'via';

export function shouldPrefetch({ isBot, url }: ShouldPrefetchParams): boolean {
  const isSharedLink =
    url.searchParams.has(PREFETCH_SHARE_PARAM) &&
    !url.searchParams.has(SHARE_VIA_PARAM);

  return isBot || isSharedLink;
}
