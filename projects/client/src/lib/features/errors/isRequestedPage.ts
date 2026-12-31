type RequestedPageParams = {
  target: URL;
  current: string;
  navigatingTo: URL | Nil;
};

export function isRequestedPage({
  target,
  current,
  navigatingTo,
}: RequestedPageParams): boolean {
  return target.href === current || target.href === navigatingTo?.href;
}
