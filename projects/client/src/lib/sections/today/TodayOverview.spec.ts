import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { UpNextResponseMock } from '$mocks/data/sync/response/UpNextResponseMock.ts';
import { server } from '$mocks/server.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import TodayNavigationHost from '$test/beds/today/TodayNavigationHost.svelte';
import { screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import TodayOverview from './TodayOverview.svelte';

describe('TodayOverview', () => {
  it('should group friend activity by title by default', async () => {
    renderComponent(TodayOverview, { props: {} });

    expect(
      await screen.findByText('From people you follow'),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('button', { name: MovieHereticMappedMock.title }),
    ).toBeInTheDocument();
    expect(screen.getByText('Most active')).toBeInTheDocument();
  });

  it('should feature a milestone story as the hero', async () => {
    renderComponent(TodayOverview, { props: {} });

    expect(
      await screen.findByRole('link', {
        name: `Play the story for ${ShowSiloMappedMock.title}`,
      }),
    ).toBeInTheDocument();
  });

  it('should open a title to show who did what', async () => {
    const user = userEvent.setup();
    renderComponent(TodayOverview, { props: {} });

    const tile = await screen.findByRole('button', {
      name: MovieHereticMappedMock.title,
    });
    await user.click(tile);

    expect(
      await screen.findByRole('link', {
        name: `Play the story for ${MovieHereticMappedMock.title}`,
      }),
    ).toBeInTheDocument();
  });

  it('should open a person from most active without grouping by person', async () => {
    const user = userEvent.setup();
    renderComponent(TodayOverview, { props: {} });

    const mostActive = await waitFor(() =>
      assertDefined(
        document.querySelector<HTMLElement>('.trakt-today-most-active'),
      ),
    );
    const person = assertDefined(
      within(mostActive).getAllByRole('button').at(0),
    );
    await user.click(person);

    await waitFor(() => {
      expect(
        document.querySelector('.trakt-today-person-drawer'),
      ).toBeInTheDocument();
    });
  });

  it('should keep the stories when the previous page resets its filters', async () => {
    setAuthorization(true);
    const releasedAt = new Date().toISOString();
    server.use(
      http.get('http://localhost/v3/users/me/following/activities', () =>
        HttpResponse.json([]),
      ),
      http.get('http://localhost/sync/playback/movies', () =>
        HttpResponse.json([]),
      ),
      http.get('http://localhost/sync/progress/up_next*', () =>
        HttpResponse.json(
          UpNextResponseMock.map((item) => ({
            ...item,
            progress: {
              ...item.progress,
              next_episode: {
                ...item.progress.next_episode,
                first_aired: releasedAt,
                effective_release_date: releasedAt,
              },
            },
          })),
        ),
      ),
    );

    const user = userEvent.setup();
    renderComponent(TodayNavigationHost, { props: {} });
    await screen.findByRole('link', { name: "Open today's stories" });

    await user.click(screen.getByRole('button', { name: 'Go to today' }));

    expect(
      await screen.findByRole('link', { name: "Play all of today's stories" }),
    ).toBeInTheDocument();
  });
});
