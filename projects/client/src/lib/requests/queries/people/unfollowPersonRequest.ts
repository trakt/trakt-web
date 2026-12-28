import { api, type ApiParams } from '$lib/requests/api.ts';

type UnfollowPersonRequest = { slug: string } & ApiParams;

export function unfollowPersonRequest({
  slug,
  fetch,
}: UnfollowPersonRequest): Promise<boolean> {
  return api({ fetch })
    .people.unfollow({ params: { id: slug } })
    .then(({ status }) => status === 204);
}
