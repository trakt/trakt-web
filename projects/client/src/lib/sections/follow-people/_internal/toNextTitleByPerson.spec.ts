import type { FollowedPersonTitle } from '$lib/requests/models/FollowedPersonTitle.ts';
import { describe, expect, it } from 'vitest';
import { toNextTitleByPerson } from './toNextTitleByPerson.ts';

const title = (key: string, ...ids: number[]) =>
  ({ key, people: ids.map((id) => ({ id })) }) as FollowedPersonTitle;

describe('toNextTitleByPerson', () => {
  it('should give each person their first title in the list', () => {
    const next = toNextTitleByPerson([
      title('february', 1),
      title('july', 1, 2),
    ]);

    expect(next.get(1)?.key).toBe('february');
    expect(next.get(2)?.key).toBe('july');
  });

  it('should leave out people without a title', () => {
    expect(toNextTitleByPerson([title('february', 1)]).has(2)).toBe(false);
  });
});
