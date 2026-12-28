import { runQuery } from '$test/beds/query/runQuery.ts';
import { of, tap } from 'rxjs';
import { afterEach, describe, expect, it } from 'vitest';
import { useListSorting } from './useListSorting.ts';

describe('store: useListSorting', () => {
  afterEach(() => {
    history.replaceState(null, '', '/');
  });

  describe('watchlist', () => {
    const props = { type: 'watchlist', intent: 'default' } as const;

    it('should derive the sorting from the URL', async () => {
      history.replaceState(null, '', '/?sort_by=added&sort_how=asc');

      const { sorting, sortHow } = await runQuery({
        factory: () => useListSorting(props).current,
      });

      expect(sorting.value).toBe('added');
      expect(sortHow).toBe('asc');
    });

    it('should derive the defaults when the URL has no sort params', async () => {
      const { sorting, sortHow } = await runQuery({
        factory: () => useListSorting(props).current,
      });

      expect(sorting.value).toBe(undefined);
      expect(sortHow).toBe('desc');
    });

    it('should not emit a fallback sort before the URL sort', async () => {
      history.replaceState(null, '', '/?sort_by=added&sort_how=asc');

      const emissions: string[] = [];
      await runQuery({
        factory: () =>
          useListSorting(props).current.pipe(
            tap(({ sorting, sortHow }) =>
              emissions.push(`${sorting.value}-${sortHow}`),
            ),
          ),
      });
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(emissions).toEqual(['added-asc']);
    });
  });

  describe('watchlist: for you', () => {
    const optionValues = async (
      props: Parameters<typeof useListSorting>[0],
    ) => {
      const options = await runQuery({
        factory: () => of(useListSorting(props).options),
      });

      return options.map((option) => option.value);
    };

    it('should offer for you when the user can sort for you', async () => {
      const values = await optionValues({
        type: 'watchlist',
        intent: 'default',
        hasVipSorts: true,
      });

      expect(values).toContain('for_you');
    });

    it('should not offer for you when the user cannot sort for you', async () => {
      const values = await optionValues({
        type: 'watchlist',
        intent: 'default',
        hasVipSorts: false,
      });

      expect(values).not.toContain('for_you');
    });

    it('should offer clean up only with vip sorts', async () => {
      const allowed = await optionValues({
        type: 'watchlist',
        intent: 'default',
        hasVipSorts: true,
      });
      const denied = await optionValues({
        type: 'watchlist',
        intent: 'default',
        hasVipSorts: false,
      });

      expect(allowed).toContain('cleanup');
      expect(denied).not.toContain('cleanup');
    });

    it('should derive clean up from the URL when allowed', async () => {
      history.replaceState(null, '', '/?sort_by=cleanup&sort_how=desc');

      const { sorting } = await runQuery({
        factory: () =>
          useListSorting({
            type: 'watchlist',
            intent: 'default',
            hasVipSorts: true,
          }).current,
      });

      expect(sorting.value).toBe('cleanup');
    });

    it('should not offer for you by default', async () => {
      const values = await optionValues({
        type: 'watchlist',
        intent: 'start',
      });

      expect(values).not.toContain('for_you');
    });

    it('should offer only for you on the other lists with vip sorts', async () => {
      const lists = [
        { type: 'user-list', list: undefined },
        { type: 'favorites', slug: 'sefer' },
        { type: 'watchlist', intent: 'start' },
      ] as const;

      for (const list of lists) {
        const values = await optionValues({ ...list, hasVipSorts: true });

        expect(values).toContain('for_you');
        expect(values).not.toContain('cleanup');
      }
    });

    it('should lock for you without vip sorts, except on progress', async () => {
      const lockedValues = async (
        props: Parameters<typeof useListSorting>[0],
      ) => {
        const locked = await runQuery({
          factory: () => of(useListSorting(props).lockedOptions),
        });

        return locked.map((option) => option.value);
      };
      const list = { type: 'user-list', list: undefined } as const;

      expect(await lockedValues(list)).toEqual(['for_you']);
      expect(await lockedValues({ ...list, hasVipSorts: true })).toEqual([]);
      expect(
        await lockedValues({ type: 'watchlist', intent: 'default' }),
      ).toEqual(['for_you', 'cleanup']);
      expect(await lockedValues({ type: 'progress', slug: 'sefer' })).toEqual(
        [],
      );
    });

    it('should not offer for you on the other lists without vip sorts', async () => {
      const values = [
        ...(await optionValues({ type: 'user-list', list: undefined })),
        ...(await optionValues({ type: 'favorites', slug: 'sefer' })),
        ...(await optionValues({ type: 'progress', slug: 'sefer' })),
      ];

      expect(values).not.toContain('for_you');
    });

    it('should derive for you from the URL when allowed', async () => {
      history.replaceState(null, '', '/?sort_by=for_you&sort_how=desc');

      const { sorting, sortHow } = await runQuery({
        factory: () =>
          useListSorting({
            type: 'watchlist',
            intent: 'default',
            hasVipSorts: true,
          }).current,
      });

      expect(sorting.value).toBe('for_you');
      expect(sortHow).toBe('desc');
    });

    it('should fall back to the default sort from the URL when not allowed', async () => {
      history.replaceState(null, '', '/?sort_by=for_you&sort_how=desc');

      const { sorting } = await runQuery({
        factory: () =>
          useListSorting({
            type: 'watchlist',
            intent: 'default',
            hasVipSorts: false,
          }).current,
      });

      expect(sorting.value).toBe(undefined);
    });
  });

  describe('favorites', () => {
    const props = { type: 'favorites', slug: 'sefer' } as const;

    it('should derive the defaults when the URL has no sort params', async () => {
      const { sorting, sortHow } = await runQuery({
        factory: () => useListSorting(props).current,
      });

      expect(sorting.value).toBe('added');
      expect(sortHow).toBe('desc');
    });
  });
});
