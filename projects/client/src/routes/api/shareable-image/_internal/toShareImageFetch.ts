import { fetchWithoutAuthorization } from './fetchWithoutAuthorization.ts';
import { fetchWithUserAgent } from './fetchWithUserAgent.ts';

type ToShareImageFetchProps = {
  request: Request;
  fetch: typeof globalThis.fetch;
};

export function toShareImageFetch({ request, fetch }: ToShareImageFetchProps) {
  return fetchWithoutAuthorization(
    fetchWithUserAgent({
      userAgent: request.headers.get('user-agent'),
      fetch,
    }),
  );
}
