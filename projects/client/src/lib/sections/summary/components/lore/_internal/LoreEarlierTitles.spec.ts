import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import { MovieLoreVipMappedMock } from '$mocks/data/summary/movie-lore/mapped/MovieLoreVipMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { fireEvent, screen } from '@testing-library/svelte';
import type { Observable } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoreEarlierTitles from './LoreEarlierTitles.svelte';

vi.mock('../../movie-lore/useLoreEntry.ts', async () => {
  const { map } = await import('rxjs');
  const { MovieHereticMappedMock: movie } = await import(
    '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts'
  );

  return {
    useLoreEntry: (target$: Observable<{ slug: string }>) =>
      target$.pipe(map(({ slug }) => ({ ...movie, slug, title: slug }))),
  };
});

const toFilm = (id: number, slug: string) => ({
  id,
  slug,
  title: slug,
  year: 2000 + id,
  poster: null,
});
const ONE = toFilm(1, 'one');
const TWO = toFilm(2, 'two');

const toLore = (
  verdict: NonNullable<MovieLore['watchFirst']>['verdict'],
  movies = [ONE, TWO],
): MovieLore => ({
  ...MovieLoreVipMappedMock,
  watchFirst: { verdict, note: 'Start with these.', movies, shows: [] },
  earlier: [ONE, TWO],
});

const onRecap = vi.fn();

const render = (lore: MovieLore, hasWatched = false) =>
  renderComponent(LoreEarlierTitles, {
    props: { lore, hasWatched, isRecapFocused: false, onRecap },
  });

const findCard = (slug: string) =>
  screen.findByRole('img', { name: new RegExp(slug) });

describe('LoreEarlierTitles', () => {
  beforeEach(() => {
    onRecap.mockClear();
    setAuthorization(true);
  });

  it('should answer the question and show a card for each film', async () => {
    render(toLore('required'));

    expect(await screen.findByText('Yes. Two to watch first.')).toBeTruthy();
    expect(await findCard('one')).toBeTruthy();
    expect(await findCard('two')).toBeTruthy();
    expect(screen.getByText('Start with these.')).toBeTruthy();
    expect(screen.getByText('Add both to watchlist')).toBeTruthy();
  });

  it('should keep the other films behind the optional row', async () => {
    render(toLore('helpful', [TWO]));

    expect(
      await screen.findByText('It helps. One to watch first.'),
    ).toBeTruthy();
    expect(await findCard('two')).toBeTruthy();
    expect(screen.queryByRole('img', { name: /one/ })).toBeNull();
    expect(screen.getByText('1 optional film')).toBeTruthy();
  });

  it('should list every film as optional when none is needed', async () => {
    render(toLore('not_needed', [ONE]));

    expect(await screen.findByText('No. Jump right in.')).toBeTruthy();
    expect(screen.getByText('2 optional films')).toBeTruthy();
    expect(screen.queryByText(/to watchlist/)).toBeNull();
  });

  it('should drop the question once the title was watched', async () => {
    render(toLore('required'), true);

    expect(await screen.findByText('Watch first')).toBeTruthy();
    expect(screen.queryByText('Yes. Two to watch first.')).toBeNull();
    expect(screen.queryByText('Start with these.')).toBeNull();
  });

  it('should not offer to save films when signed out', async () => {
    setAuthorization(false);
    render(toLore('required'));

    expect(await screen.findByText('Yes. Two to watch first.')).toBeTruthy();
    expect(screen.queryByText('Add both to watchlist')).toBeNull();
  });

  it('should open the recaps', async () => {
    render(toLore('required'));

    await fireEvent.click(
      await screen.findByRole('button', { name: /^Previously/ }),
    );

    expect(onRecap).toHaveBeenCalledOnce();
  });
});
