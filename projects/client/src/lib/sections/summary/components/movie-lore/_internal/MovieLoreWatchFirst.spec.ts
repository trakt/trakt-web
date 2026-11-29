import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, within } from '@testing-library/svelte';
import type { Observable } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MovieLoreWatchFirst from './MovieLoreWatchFirst.svelte';

vi.mock('../useLoreMovieEntry.ts', async () => {
  const { map } = await import('rxjs');
  const { MovieHereticMappedMock: entry } = await import(
    '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts'
  );

  return {
    useLoreMovieEntry: (slug$: Observable<string>) =>
      slug$.pipe(
        map((slug) => ({
          ...entry,
          slug,
          id: slug.length,
          title: slug.charAt(0).toUpperCase() + slug.slice(1),
        })),
      ),
  };
});

vi.mock('../useLoreShowEntry.ts', async () => {
  const { map } = await import('rxjs');
  const { ShowSiloMappedMock: entry } = await import(
    '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts'
  );

  return {
    useLoreShowEntry: (slug$: Observable<string>) =>
      slug$.pipe(
        map((slug) => ({
          ...entry,
          slug,
          id: slug.length,
          title: slug.charAt(0).toUpperCase() + slug.slice(1),
        })),
      ),
  };
});

const THREE = {
  id: 3,
  slug: 'three',
  title: 'Three',
  year: 2018,
  poster: null,
};
const FOUR = { id: 4, slug: 'four', title: 'Four', year: 2019, poster: null };

const SIX = { id: 6, slug: 'six', title: 'Six', year: 2019, poster: null };
const SEVEN = {
  id: 5,
  slug: 'seven',
  title: 'Seven',
  year: 2020,
  poster: null,
};

const WATCH_FIRST = {
  verdict: 'helpful' as const,
  note: 'The last two set this one up.',
  movies: [THREE],
  shows: [],
};

function render({
  watchedIds = new Set<number>(),
  watchedShowIds = new Set<number>(),
  shows = [],
}: {
  watchedIds?: ReadonlySet<number>;
  watchedShowIds?: ReadonlySet<number>;
  shows?: Array<typeof SIX>;
} = {}) {
  return renderComponent(MovieLoreWatchFirst, {
    props: {
      watchFirst: { ...WATCH_FIRST, shows },
      earlier: [THREE, FOUR],
      media: { ...MovieHereticMappedMock, title: 'Five' },
      mustWatchIds: new Set([THREE.id]),
      watchedIds,
      watchedShowIds,
    },
  });
}

describe('MovieLoreWatchFirst', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should show the verdict and its note above the posters', async () => {
    render();

    expect(await screen.findByText('The earlier films help')).toBeTruthy();
    expect(screen.getByText('The last two set this one up.')).toBeTruthy();
    expect(screen.getByText('Do I need the films first?')).toBeTruthy();
  });

  it('should tag each poster as must watch or optional and end on this film', async () => {
    render();

    expect(await screen.findByText('Must watch')).toBeTruthy();
    expect(screen.getByText('Optional')).toBeTruthy();
    expect(screen.getByText('This film')).toBeTruthy();
    expect(screen.getByText('Three')).toBeTruthy();
    expect(screen.getByText('Four')).toBeTruthy();
    expect(screen.getByText('Five')).toBeTruthy();
  });

  it('should mark the posters of the films the viewer has seen', async () => {
    const { container } = render({ watchedIds: new Set([FOUR.id]) });

    await screen.findByText('Four');

    expect(
      container.querySelectorAll(
        'trakt-indicator-tag[data-indicator="watched"]',
      ),
    ).toHaveLength(1);
  });

  it('should give every earlier film its action menu but not this film', async () => {
    render();

    expect(
      await screen.findByRole('button', { name: 'Pop up menu for "Three"' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Pop up menu for "Four"' }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'Pop up menu for "Five"' }),
    ).toBeNull();
  });

  it('should tag a show as this show and not read its id as a watched film', async () => {
    const { container } = renderComponent(MovieLoreWatchFirst, {
      props: {
        watchFirst: WATCH_FIRST,
        earlier: [THREE, FOUR],
        media: { ...ShowSiloMappedMock, id: THREE.id },
        mustWatchIds: new Set([THREE.id]),
        watchedIds: new Set([THREE.id]),
        watchedShowIds: new Set<number>(),
      },
    });

    expect(await screen.findByText('This show')).toBeTruthy();
    expect(within(container).queryByText('This film')).toBeNull();
    expect(
      container.querySelectorAll(
        'trakt-indicator-tag[data-indicator="watched"]',
      ),
    ).toHaveLength(1);
  });

  it('should leave out the posters without earlier films', async () => {
    const { container } = renderComponent(MovieLoreWatchFirst, {
      props: {
        watchFirst: { ...WATCH_FIRST, verdict: 'not_needed', movies: [] },
        earlier: [],
        media: MovieHereticMappedMock,
        mustWatchIds: new Set<number>(),
        watchedIds: new Set<number>(),
        watchedShowIds: new Set<number>(),
      },
    });

    expect(await screen.findByText('Works on its own')).toBeTruthy();
    expect(container.querySelector('.watch-first-films')).toBeNull();
    expect(within(container).queryByText('This film')).toBeNull();
  });

  it('should keep the films heading when no show is listed', async () => {
    render();

    expect(await screen.findByText('Do I need the films first?')).toBeTruthy();
    expect(screen.queryByText('Do I need to watch anything first?')).toBeNull();
  });

  it('should ask about anything and list the must-watch shows after the films, before this film', async () => {
    const { container } = render({ shows: [SIX, SEVEN] });

    expect(
      await screen.findByText('Do I need to watch anything first?'),
    ).toBeTruthy();
    expect(screen.queryByText('Do I need the films first?')).toBeNull();

    await screen.findByText('Six');

    const titles = Array.from(container.querySelectorAll('.film-title')).map(
      (title) => title.textContent,
    );

    expect(titles).to.deep.equal(['Three', 'Four', 'Six', 'Seven', 'Five']);
  });

  it('should tag each must-watch show as must watch', async () => {
    render({ shows: [SIX, SEVEN] });

    await screen.findByText('Six');

    expect(screen.getAllByText('Must watch')).toHaveLength(3);
  });

  it('should give every must-watch show its action menu', async () => {
    render({ shows: [SIX] });

    expect(
      await screen.findByRole('button', { name: 'Pop up menu for "Six"' }),
    ).toBeTruthy();
  });

  it('should tick a must-watch show the viewer has seen', async () => {
    const { container } = render({
      shows: [SIX],
      watchedShowIds: new Set([SIX.id]),
    });

    await screen.findByText('Six');

    expect(
      container.querySelectorAll(
        'trakt-indicator-tag[data-indicator="watched"]',
      ),
    ).toHaveLength(1);
  });

  it('should not read a watched film as a watched show with the same id', async () => {
    const { container } = render({
      shows: [{ ...SIX, id: THREE.id }],
      watchedIds: new Set([THREE.id]),
    });

    await screen.findByText('Six');

    expect(
      container.querySelectorAll(
        'trakt-indicator-tag[data-indicator="watched"]',
      ),
    ).toHaveLength(1);
  });

  it('should show the posters when only shows come before the film', async () => {
    const { container } = renderComponent(MovieLoreWatchFirst, {
      props: {
        watchFirst: { ...WATCH_FIRST, movies: [], shows: [SIX] },
        earlier: [],
        media: MovieHereticMappedMock,
        mustWatchIds: new Set<number>(),
        watchedIds: new Set<number>(),
        watchedShowIds: new Set<number>(),
      },
    });

    await screen.findByText('Six');

    expect(container.querySelector('.watch-first-films')).not.toBeNull();
  });
});
