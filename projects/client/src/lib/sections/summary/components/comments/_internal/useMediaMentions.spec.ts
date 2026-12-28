import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { UserFollowingMappedMock } from '$mocks/data/users/mapped/UserFollowingMappedMock.ts';
import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { BehaviorSubject, filter, firstValueFrom, of } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { useMediaMentions } from './useMediaMentions.ts';

const friend = assertDefined(UserFollowingMappedMock.at(0));
const stranger = {
  ...UserProfileHarryMappedMock,
  id: 987654,
  slug: 'stranger',
  username: 'stranger',
};
const source$ = new BehaviorSubject({
  type: 'movie' as const,
  slug: MovieHereticMappedMock.slug,
});

describe('store: useMediaMentions', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should list the thread first, then friends, then cast, each once', async () => {
    const redactedFriend = {
      ...friend,
      name: { first: '', last: '', full: '' },
    };
    const { mentions } = await renderStore(() =>
      useMediaMentions(source$, of([stranger, redactedFriend])),
    );

    const result = await firstValueFrom(
      mentions.pipe(
        filter(
          (list) =>
            list.some(({ group }) => group === 'cast') &&
            list.length > 2 &&
            list.at(1)?.detail === friend.name.full,
        ),
      ),
    );
    const groups = result.map(({ group }) => group);
    const hrefs = result.map(({ href }) => href);

    expect(result.at(0)?.name).toBe('@stranger');
    expect(result.at(1)?.href).toContain(`/profile/${friend.slug}`);
    expect(groups.slice(0, 2)).toEqual(['thread', 'thread']);
    expect(groups.lastIndexOf('thread')).toBe(1);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});
