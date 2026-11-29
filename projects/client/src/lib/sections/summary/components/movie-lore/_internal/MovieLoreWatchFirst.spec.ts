import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { fireEvent, screen } from '@testing-library/svelte';
import type { Observable } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LoreMovie } from '$lib/requests/models/LoreMovie.ts';
import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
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
const FIVE = { id: 5, slug: 'five', title: 'Five', year: 2021, poster: null };
const SIX = { id: 6, slug: 'six', title: 'Six', year: 2019, poster: null };
const SEVEN = {
  id: 7,
  slug: 'seven',
  title: 'Seven',
  year: 2017,
  poster: null,
};

type WatchFirst = NonNullable<MovieLore['watchFirst']>;

const WATCH_FIRST: WatchFirst = {
  verdict: 'helpful',
  note: 'The last two set this one up.',
  movies: [THREE],
  shows: [],
};

type RenderParams = {
  watchFirst?: Partial<WatchFirst>;
  earlier?: Array<LoreMovie>;
  previouslyShows?: MovieLore['previouslyShows'];
  watchedIds?: ReadonlySet<number>;
  watchedShowIds?: ReadonlySet<number>;
  isLoading?: boolean;
};

function render({
  watchFirst = {},
  earlier = [THREE, FOUR],
  previouslyShows = [],
  watchedIds = new Set<number>(),
  watchedShowIds = new Set<number>(),
  isLoading = false,
}: RenderParams = {}) {
  return renderComponent(MovieLoreWatchFirst, {
    props: {
      watchFirst: { ...WATCH_FIRST, ...watchFirst },
      earlier,
      previouslyShows,
      watchedIds,
      watchedShowIds,
      isLoading,
    },
  });
}

const TWO_MUST_WATCH: Partial<WatchFirst> = {
  verdict: 'required',
  movies: [THREE, FIVE],
};

describe('MovieLoreWatchFirst', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should show the heading and its note', async () => {
    render();

    expect(await screen.findByText('Do I need the films first?')).toBeTruthy();
    expect(screen.getByText('The last two set this one up.')).toBeTruthy();
  });

  it('should ask about anything when a must-watch show is listed', async () => {
    render({ watchFirst: { shows: [SIX] } });

    expect(
      await screen.findByText('Do I need to watch anything first?'),
    ).toBeTruthy();
    expect(screen.queryByText('Do I need the films first?')).toBeNull();
  });

  it('should not tag any row as must watch or optional', async () => {
    render({ watchFirst: { shows: [SIX] } });

    await screen.findAllByText('Six');

    expect(screen.queryByText('Must watch')).toBeNull();
    expect(screen.queryByText('Optional')).toBeNull();
  });

  describe('answer', () => {
    it('should say yes and count the unwatched must-watch titles', async () => {
      render({
        watchFirst: TWO_MUST_WATCH,
        earlier: [THREE, FOUR, FIVE],
      });

      expect(await screen.findByText('Yes. Two to watch first.')).toBeTruthy();
    });

    it('should keep helpful softer than required', async () => {
      render();

      expect(
        await screen.findByText('It helps. One to watch first.'),
      ).toBeTruthy();
    });

    it('should count what is left after the viewer has watched some', async () => {
      render({
        watchFirst: TWO_MUST_WATCH,
        earlier: [THREE, FOUR, FIVE],
        watchedIds: new Set([THREE.id]),
      });

      expect(await screen.findByText('Yes. One to watch first.')).toBeTruthy();
    });

    it('should say the viewer is ready with a full ring once every must-watch title is watched', async () => {
      const { container } = render({
        watchFirst: TWO_MUST_WATCH,
        earlier: [THREE, FOUR, FIVE],
        watchedIds: new Set([THREE.id, FIVE.id]),
      });

      expect(await screen.findByText("You're ready.")).toBeTruthy();
      expect(
        container
          .querySelector('.trakt-movie-lore-progress-ring')
          ?.getAttribute('data-state'),
      ).toBe('complete');
      expect(screen.getByText('2/2')).toBeTruthy();
    });

    it('should say to jump right in without a ring when the movie works on its own', async () => {
      const { container } = render({
        watchFirst: { verdict: 'not_needed', movies: [] },
        earlier: [],
      });

      expect(await screen.findByText('No. Jump right in.')).toBeTruthy();
      expect(
        container.querySelector('.trakt-movie-lore-progress-ring'),
      ).toBeNull();
      expect(container.querySelector('.trakt-movie-lore-up-next')).toBeNull();
    });

    it('should count every must-watch title and leave out the ring when signed out', async () => {
      setAuthorization(false);

      const { container } = render({
        watchFirst: TWO_MUST_WATCH,
        earlier: [THREE, FOUR, FIVE],
      });

      expect(await screen.findByText('Yes. Two to watch first.')).toBeTruthy();
      expect(
        container.querySelector('.trakt-movie-lore-progress-ring'),
      ).toBeNull();
      expect(container.querySelector('.row-tick')).toBeNull();
    });
  });

  describe('progress ring', () => {
    it('should count the must-watch titles the viewer has seen', async () => {
      render({
        watchFirst: TWO_MUST_WATCH,
        earlier: [THREE, FOUR, FIVE],
        watchedIds: new Set([THREE.id, FOUR.id]),
      });

      expect(await screen.findByText('1/2')).toBeTruthy();
      expect(
        screen.getByRole('img', { name: "You've seen 1 of 2 must-watch" }),
      ).toBeTruthy();
    });

    it('should count a must-watch show with the films', async () => {
      render({
        watchFirst: { shows: [SIX] },
        watchedShowIds: new Set([SIX.id]),
      });

      expect(await screen.findByText('1/2')).toBeTruthy();
    });
  });

  describe('up next', () => {
    it('should pick the first unwatched must-watch title in release order, a show between the films by year', async () => {
      const { container } = render({
        watchFirst: {
          verdict: 'required',
          movies: [THREE, FIVE],
          shows: [SIX],
        },
        earlier: [THREE, FOUR, FIVE],
        watchedIds: new Set([THREE.id]),
      });

      expect(await screen.findByText('Up next')).toBeTruthy();
      expect(container.querySelector('.up-next-title')?.textContent).toBe(
        'Six',
      );
    });

    it('should lead with the film when a show shares its year', async () => {
      const { container } = render({
        watchFirst: { verdict: 'required', movies: [FOUR], shows: [SIX] },
      });

      await screen.findByText('Up next');

      expect(container.querySelector('.up-next-title')?.textContent).toBe(
        'Four',
      );
    });

    it('should move on to the next title once the first is watched', async () => {
      const { container } = render({
        watchFirst: {
          verdict: 'required',
          movies: [SEVEN, THREE],
        },
        earlier: [SEVEN, THREE],
        watchedIds: new Set([SEVEN.id]),
      });

      await screen.findByText('Up next');

      expect(container.querySelector('.up-next-title')?.textContent).toBe(
        'Three',
      );
    });

    it('should offer to add it to the watchlist and to mark it as watched', async () => {
      render();

      expect(
        await screen.findByRole('button', {
          name: 'Add "Three" to your Watchlist',
        }),
      ).toBeTruthy();
      expect(
        screen.getByRole('button', { name: 'Mark "Three" as watched' }),
      ).toBeTruthy();
    });

    it('should show the episode count of a show', async () => {
      const { container } = render({
        watchFirst: { verdict: 'required', movies: [], shows: [SIX] },
      });

      await screen.findByText('Up next');

      expect(
        container.querySelectorAll(
          '.trakt-movie-lore-up-next .trakt-movie-lore-episode-count',
        ),
      ).toHaveLength(1);
    });

    it('should leave out the image card once every must-watch title is watched', async () => {
      render({ watchedIds: new Set([THREE.id]) });

      expect(await screen.findByText("You're ready.")).toBeTruthy();
      expect(screen.queryByText('Up next')).toBeNull();
    });

    it('should leave out the image card while the watched titles load', async () => {
      const { container } = render({ isLoading: true });

      await screen.findAllByText('Three');

      expect(container.querySelector('.trakt-movie-lore-up-next')).toBeNull();
      expect(
        container.querySelector('.trakt-movie-lore-progress-ring'),
      ).toBeNull();
    });
  });

  describe('checklist', () => {
    it('should list the must-watch titles in release order', async () => {
      const { container } = render({
        watchFirst: {
          verdict: 'required',
          movies: [THREE, FIVE],
          shows: [SIX],
        },
        earlier: [THREE, FOUR, FIVE],
      });

      await screen.findByText('Up next');

      const titles = Array.from(
        container.querySelectorAll('.watch-first-checklist .row-title'),
      ).map((title) => title.textContent);

      expect(titles).to.deep.equal(['Three', 'Six', 'Five']);
    });

    it('should tick the titles the viewer has watched and leave the rest empty', async () => {
      const { container } = render({
        watchFirst: TWO_MUST_WATCH,
        earlier: [THREE, FOUR, FIVE],
        watchedIds: new Set([THREE.id]),
      });

      await screen.findByText('Up next');

      expect(
        container.querySelectorAll('.row-tick[data-state="seen"]'),
      ).toHaveLength(1);
      expect(
        container.querySelectorAll('.row-tick[data-state="unseen"]'),
      ).toHaveLength(1);
    });

    it('should not read a watched film as a watched show with the same id', async () => {
      const { container } = render({
        watchFirst: { shows: [{ ...SIX, id: THREE.id }] },
        watchedIds: new Set([THREE.id]),
      });

      await screen.findAllByText('Six');

      expect(
        container.querySelectorAll('.row-tick[data-state="seen"]'),
      ).toHaveLength(1);
    });

    it('should hold the ticks back while the watched titles load', async () => {
      const { container } = render({ isLoading: true });

      await screen.findAllByText('Three');

      expect(container.querySelector('.row-tick[data-state]')).toBeNull();
    });

    it('should give every must-watch title its action menu', async () => {
      render({ watchFirst: { shows: [SIX] } });

      expect(
        await screen.findByRole('button', { name: 'Pop up menu for "Three"' }),
      ).toBeTruthy();
      expect(
        screen.getByRole('button', { name: 'Pop up menu for "Six"' }),
      ).toBeTruthy();
    });

    it('should show the episode count on a show row', async () => {
      const { container } = render({ watchFirst: { shows: [SIX] } });

      await screen.findAllByText('Six');

      expect(
        container.querySelectorAll(
          '.trakt-movie-lore-watch-first-row .trakt-movie-lore-episode-count',
        ),
      ).toHaveLength(1);
    });
  });

  describe('optional titles', () => {
    it('should fold the earlier films that are not must-watch', async () => {
      render();

      const trigger = await screen.findByRole('button', {
        name: /1 optional film/,
      });

      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(screen.queryByText('Four')).toBeNull();
    });

    it('should open the optional rows on tap', async () => {
      render({ earlier: [THREE, FOUR, FIVE] });

      await fireEvent.click(
        await screen.findByRole('button', { name: /2 optional films/ }),
      );

      expect(await screen.findByText('Four')).toBeTruthy();
      expect(screen.getByText('Five')).toBeTruthy();
    });

    it('should call them titles when a show is optional too', async () => {
      render({ previouslyShows: [{ show: SIX, summary: '' }] });

      expect(
        await screen.findByRole('button', { name: /2 optional titles/ }),
      ).toBeTruthy();
    });

    it('should hide the row without optional titles', async () => {
      const { container } = render({ earlier: [THREE] });

      await screen.findAllByText('Three');

      expect(
        container.querySelector('.trakt-movie-lore-optional-titles'),
      ).toBeNull();
    });
  });
});
