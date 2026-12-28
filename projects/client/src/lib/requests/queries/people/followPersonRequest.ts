import { api, type ApiParams } from '$lib/requests/api.ts';

type FollowPersonRequest = { slug: string } & ApiParams;
type FollowPersonOutcome = 'followed' | 'limit' | 'failed';

export async function followPersonRequest({
  slug,
  fetch,
}: FollowPersonRequest): Promise<FollowPersonOutcome> {
  const { status } = await api({ fetch }).people.follow({
    params: { id: slug },
  });

  if (status === 420) return 'limit';
  return status === 200 || status === 201 ? 'followed' : 'failed';
}
