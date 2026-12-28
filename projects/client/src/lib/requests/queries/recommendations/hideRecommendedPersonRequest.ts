import { api, type ApiParams } from '$lib/requests/api.ts';

type HideRecommendedPersonRequest = {
  slug: string;
  isHidden: boolean;
} & ApiParams;

export function hideRecommendedPersonRequest({
  slug,
  isHidden,
  fetch,
}: HideRecommendedPersonRequest): Promise<boolean> {
  const { hide, unhide } = api({ fetch }).recommendations.people;
  const request = isHidden ? hide : unhide;

  return request({ params: { id: slug } }).then(({ status }) => status === 204);
}
