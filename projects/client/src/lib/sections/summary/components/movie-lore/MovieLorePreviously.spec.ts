import { MovieLoreVipMappedMock } from '$mocks/data/summary/movie-lore/mapped/MovieLoreVipMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { fireEvent, screen } from '@testing-library/svelte';
import { type Observable, of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MovieLorePreviously from './MovieLorePreviously.svelte';
import { toLoreTitleState } from './_internal/toLoreTitleState.ts';

const spoiler = vi.hoisted(() => ({ isHidden: true }));

vi.mock('$lib/features/spoilers/useSpoiler.ts', () => ({
  useSpoiler: () => ({ isSpoilerHidden: of(spoiler.isHidden) }),
}));

vi.mock('./useLoreEntry.ts', async () => {
  const { map: toEntry } = await import('rxjs');
  const { MovieHereticMappedMock: movie } = await import(
    '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts'
  );
  const { ShowSiloMappedMock: show } = await import(
    '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts'
  );

  return {
    useLoreEntry: (target$: Observable<{ type: string; slug: string }>) =>
      target$.pipe(
        toEntry(({ type, slug }) => ({
          ...(type === 'movie' ? movie : show),
          slug,
        })),
      ),
  };
});

const DUNE_ID = 287071;
const SILO_ID = 158415;
const SILO = {
  id: SILO_ID,
  slug: 'silo',
  title: 'Silo',
  year: 2023,
  poster: null,
};
const SILO_RECAP = 'Juliette Nichols';
const SILO_SUMMARY = `${SILO_RECAP} is a mechanic who becomes sheriff.`;
const SHOW_SILO = 'Show the recap of Silo, spoils this show';
const SHOW_DUNE = 'Show the recap of Dune, spoils this film';
const DUNE_RECAP = 'Duke Leto Atreides';

function render({
  watchedIds,
  mustWatchIds = new Set<number>(),
  previouslyShows = [],
  watchedShowIds = new Set<number>(),
  mustWatchShowIds = new Set<number>(),
  onReveal = vi.fn(),
}: {
  watchedIds: ReadonlySet<number>;
  mustWatchIds?: ReadonlySet<number>;
  previouslyShows?: typeof MovieLoreVipMappedMock.previouslyShows;
  watchedShowIds?: ReadonlySet<number>;
  mustWatchShowIds?: ReadonlySet<number>;
  onReveal?: () => void;
}) {
  return renderComponent(MovieLorePreviously, {
    props: {
      previously: MovieLoreVipMappedMock.previously,
      previouslyShows,
      media: { id: 537449, title: 'Dune: Part Two', type: 'movie' },
      titleState: toLoreTitleState({
        watchFirst: {
          verdict: 'required',
          note: '',
          movies: [...mustWatchIds].map((id) => ({ ...SILO, id })),
          shows: [...mustWatchShowIds].map((id) => ({ ...SILO, id })),
        },
        watchedIds,
        watchedShowIds,
      }),
      onReveal,
    },
  });
}

const SILO_ROW = { show: SILO, summary: SILO_SUMMARY };

describe('MovieLorePreviously', () => {
  beforeEach(() => {
    spoiler.isHidden = true;
  });

  it('should keep the recap of an earlier film the viewer has not watched collapsed behind a show button', async () => {
    render({ watchedIds: new Set() });

    const show = await screen.findByRole('button', { name: SHOW_DUNE });

    expect(show).toBeTruthy();
    expect(screen.getByTitle('Spoils this film')).toBeTruthy();
    expect(screen.getByText('Dune')).toBeTruthy();
    expect(screen.queryByText(DUNE_RECAP)).toBeNull();
  });

  it('should open the recap in place when the viewer shows it and report it', async () => {
    const onReveal = vi.fn();
    render({ watchedIds: new Set(), onReveal });

    await fireEvent.click(
      await screen.findByRole('button', { name: SHOW_DUNE }),
    );

    expect(onReveal).toHaveBeenCalledOnce();
    expect(await screen.findByText(DUNE_RECAP)).toBeTruthy();
    expect(screen.queryByRole('button', { name: SHOW_DUNE })).toBeNull();
  });

  it('should show the recap of an unwatched film when the account shows spoilers', async () => {
    spoiler.isHidden = false;
    render({ watchedIds: new Set() });

    expect(await screen.findByText(DUNE_RECAP)).toBeTruthy();
    expect(screen.queryByRole('button', { name: SHOW_DUNE })).toBeNull();
  });

  it('should show the recap of an earlier film the viewer has watched and tick its poster', async () => {
    const { container } = render({ watchedIds: new Set([DUNE_ID]) });

    expect(await screen.findByText(DUNE_RECAP)).toBeTruthy();
    expect(screen.queryByRole('button', { name: SHOW_DUNE })).toBeNull();
    expect(
      container.querySelectorAll(
        'trakt-indicator-tag[data-indicator="watched"]',
      ),
    ).toHaveLength(1);
  });

  it('should tag an unseen must-watch film and leave the other films untagged', async () => {
    const { unmount } = render({
      watchedIds: new Set(),
      mustWatchIds: new Set([DUNE_ID]),
    });

    expect(await screen.findByText('Must watch')).toBeTruthy();

    unmount();

    render({ watchedIds: new Set(), mustWatchIds: new Set() });

    await screen.findByText('Dune');

    expect(screen.queryByText('Must watch')).toBeNull();
    expect(screen.queryByText('Optional')).toBeNull();
  });

  it('should drop the tag once the must-watch film is seen', async () => {
    render({
      watchedIds: new Set([DUNE_ID]),
      mustWatchIds: new Set([DUNE_ID]),
    });

    await screen.findByText('Dune');

    expect(screen.queryByText('Must watch')).toBeNull();
  });

  it('should give each earlier film an action menu when signed in', async () => {
    setAuthorization(true);
    render({ watchedIds: new Set() });

    expect(
      await screen.findByRole('button', { name: 'Pop up menu for "Dune"' }),
    ).toBeTruthy();
  });

  it('should end on the movie the recap leads up to', async () => {
    render({ watchedIds: new Set([DUNE_ID]) });

    expect(await screen.findByText('Up next: Dune: Part Two')).toBeTruthy();
  });

  it('should list the shows with the films by year and give each an episode count', async () => {
    const { container } = render({
      watchedIds: new Set([DUNE_ID]),
      watchedShowIds: new Set([SILO_ID]),
      previouslyShows: [
        {
          show: { ...SILO, id: 1, slug: 'early', year: 2010, title: 'Early' },
          summary: 'Early.',
        },
        SILO_ROW,
      ],
    });

    await screen.findByText('Silo');

    const titles = Array.from(
      container.querySelectorAll('.timeline-heading > .bold'),
    ).map((title) => title.textContent);

    expect(titles).to.deep.equal(['Early', 'Dune', 'Silo']);
    expect(await screen.findAllByText('15 eps.')).toHaveLength(2);
  });

  it('should not give the films an episode count', async () => {
    render({ watchedIds: new Set([DUNE_ID]) });

    await screen.findByText('Dune');

    expect(screen.queryByText('15 eps.')).toBeNull();
  });

  it('should keep the recap of a show the viewer has not watched collapsed behind a show button', async () => {
    render({
      watchedIds: new Set([DUNE_ID]),
      previouslyShows: [SILO_ROW],
    });

    expect(await screen.findByRole('button', { name: SHOW_SILO })).toBeTruthy();
    expect(screen.queryByText(SILO_RECAP, { exact: false })).toBeNull();
  });

  it('should open the recap of a show in place when the viewer shows it and report it', async () => {
    const onReveal = vi.fn();
    render({
      watchedIds: new Set([DUNE_ID]),
      previouslyShows: [SILO_ROW],
      onReveal,
    });

    await fireEvent.click(
      await screen.findByRole('button', { name: SHOW_SILO }),
    );

    expect(onReveal).toHaveBeenCalledOnce();
    expect(await screen.findByText(SILO_RECAP, { exact: false })).toBeTruthy();
  });

  it('should show the recap of a show the viewer has watched and tick its poster', async () => {
    const { container } = render({
      watchedIds: new Set(),
      watchedShowIds: new Set([SILO_ID]),
      previouslyShows: [SILO_ROW],
    });

    expect(await screen.findByText(SILO_RECAP, { exact: false })).toBeTruthy();
    expect(screen.queryByRole('button', { name: SHOW_SILO })).toBeNull();
    expect(
      container.querySelectorAll(
        'trakt-indicator-tag[data-indicator="watched"]',
      ),
    ).toHaveLength(1);
  });

  it('should not read a watched film as a watched show with the same id', async () => {
    render({
      watchedIds: new Set([DUNE_ID]),
      previouslyShows: [
        { show: { ...SILO, id: DUNE_ID }, summary: 'Same id.' },
      ],
    });

    expect(await screen.findByRole('button', { name: SHOW_SILO })).toBeTruthy();
  });

  it('should tag an unseen must-watch show and drop the tag once it is seen', async () => {
    const { unmount } = render({
      watchedIds: new Set([DUNE_ID]),
      previouslyShows: [SILO_ROW],
      mustWatchShowIds: new Set([SILO_ID]),
    });

    expect(await screen.findByText('Must watch')).toBeTruthy();

    unmount();

    render({
      watchedIds: new Set([DUNE_ID]),
      watchedShowIds: new Set([SILO_ID]),
      previouslyShows: [SILO_ROW],
      mustWatchShowIds: new Set([SILO_ID]),
    });

    await screen.findByText('Silo');

    expect(screen.queryByText('Must watch')).toBeNull();
  });

  it('should give each show an action menu when signed in', async () => {
    setAuthorization(true);
    render({
      watchedIds: new Set([DUNE_ID]),
      previouslyShows: [SILO_ROW],
    });

    expect(
      await screen.findByRole('button', { name: 'Pop up menu for "Silo"' }),
    ).toBeTruthy();
  });

  it('should leave the timeline as it is when there are no shows', async () => {
    const { container } = render({
      watchedIds: new Set([DUNE_ID]),
      previouslyShows: [],
    });

    await screen.findByText('Dune');

    expect(container.querySelectorAll('.timeline-card')).toHaveLength(1);
  });
});
