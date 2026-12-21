import type { RecommendationSource } from '$lib/requests/models/RecommendationSource.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import RecommendationSourcesDrawer from './RecommendationSourcesDrawer.svelte';

const NO_REASON = /We don't have a clear reason for this one yet/;

const renderDrawer = (isLoading: boolean) =>
  renderComponent(RecommendationSourcesDrawer, {
    props: {
      sources: [],
      people: [],
      isLoading,
      title: 'Heretic',
      onClose: () => {},
    },
  });

describe('RecommendationSourcesDrawer', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should explain that there is no reason instead of staying blank', async () => {
    renderDrawer(false);

    expect(await screen.findByText(NO_REASON)).toBeInTheDocument();
  });

  it('should not claim there is no reason while loading', async () => {
    renderDrawer(true);

    await screen.findByText('Heretic');
    expect(screen.queryByText(NO_REASON)).toBeNull();
  });
});

describe('RecommendationSourcesDrawer: sources', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should list a movie and a show that share a trakt id', async () => {
    const id = MovieHereticMappedMock.id;
    const sources: RecommendationSource[] = [
      {
        id,
        type: 'activity',
        stars: null,
        mediaType: 'movie',
        media: MovieHereticMappedMock,
      },
      {
        id,
        type: 'activity',
        stars: null,
        mediaType: 'show',
        media: { ...ShowSiloMappedMock, id, key: `show-${id}` },
      },
    ];

    renderComponent(RecommendationSourcesDrawer, {
      props: {
        sources,
        people: [],
        isLoading: false,
        title: 'Heretic',
        onClose: () => {},
      },
    });

    await screen.findByText(MovieHereticMappedMock.title);
    const hrefs = screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));

    expect(hrefs).toContain(`/movies/${MovieHereticMappedMock.slug}`);
    expect(hrefs).toContain(`/shows/${ShowSiloMappedMock.slug}`);
  });
});
