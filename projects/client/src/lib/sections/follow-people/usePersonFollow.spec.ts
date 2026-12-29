import { recommendedOrderEdition } from '$lib/sections/lists/stores/recommendedOrderEdition.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { PersonGrantResponseMock } from '$mocks/data/people/response/PersonGrantResponseMock.ts';
import { server } from '$mocks/server.ts';
import { captureInvalidations } from '$test/beds/query/captureInvalidations.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { waitFor } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { usePersonFollow } from './usePersonFollow.ts';

const FOLLOWED_URL = 'http://localhost/users/me/following/people';
const FOLLOW_URL = 'http://localhost/people/hugh-grant/follow';
const person = { id: 4705, slug: 'hugh-grant', name: 'Hugh Grant' };

function stubServer({ follows = false, status = 201 } = {}) {
  const calls: string[] = [];
  let isFollowing = follows;

  server.use(
    http.get(FOLLOWED_URL, () =>
      HttpResponse.json(
        isFollowing
          ? [
              {
                followed_at: '2026-12-28T10:00:00.000Z',
                person: PersonGrantResponseMock,
              },
            ]
          : [],
      ),
    ),
    http.post(FOLLOW_URL, () => {
      calls.push('follow');
      if (status !== 201) return HttpResponse.json({}, { status });
      isFollowing = true;
      return HttpResponse.json({}, { status });
    }),
    http.delete(FOLLOW_URL, () => {
      calls.push('unfollow');
      isFollowing = false;
      return new HttpResponse(null, { status: 204 });
    }),
  );

  return calls;
}

async function renderFollow() {
  const { isFollowed, setFollowed } = await renderStore(() =>
    usePersonFollow({ person, source: 'test' }),
  );
  const seen: boolean[] = [];
  isFollowed.subscribe((value) => seen.push(value));

  return { seen, setFollowed };
}

describe('store: usePersonFollow', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should read whether the person is followed', async () => {
    stubServer({ follows: true });
    const { seen } = await renderFollow();

    await waitFor(() => expect(seen.at(-1)).toBe(true));
  });

  it('should show the new state before the server answers', async () => {
    const calls = stubServer();
    const { seen, setFollowed } = await renderFollow();

    const saved = setFollowed(true);
    expect(seen.at(-1)).toBe(true);

    await saved;
    expect(calls).toEqual(['follow']);
    expect(seen.at(-1)).toBe(true);
  });

  it('should refresh followed people after a follow', async () => {
    stubServer();
    const { setFollowed } = await renderFollow();

    const invalidations = await captureInvalidations(() => setFollowed(true));

    expect(invalidations).toContain(InvalidateAction.User.FollowPerson);
  });

  it('should drop the saved recommendation order after a follow', async () => {
    stubServer();
    const before = recommendedOrderEdition.current();
    const { setFollowed } = await renderFollow();

    await setFollowed(true);

    expect(recommendedOrderEdition.current()).not.toBe(before);
  });

  it('should go back when the follow limit is reached', async () => {
    stubServer({ status: 420 });
    const { seen, setFollowed } = await renderFollow();

    await setFollowed(true);

    expect(seen.at(-1)).toBe(false);
  });

  it('should end on the last choice when tapped quickly', async () => {
    const calls = stubServer();
    const { seen, setFollowed } = await renderFollow();

    const first = setFollowed(true);
    setFollowed(false);
    await first;

    expect(calls).toEqual(['follow', 'unfollow']);
    expect(seen.at(-1)).toBe(false);
  });
});
