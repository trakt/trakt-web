import { EMPTY_CREW } from '$lib/requests/_internal/mapToMediaCrew.ts';
import type { ExtendedMediaType } from '$lib/requests/models/ExtendedMediaType.ts';
import type { MediaCrew } from '$lib/requests/models/MediaCrew.ts';
import { ShowSiloPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import CastList from './CastList.svelte';

const CREW_ONLY: MediaCrew = { ...ShowSiloPeopleMappedMock, cast: [] };
const CREATOR = 'graham-yost';

function renderCastList(crew: MediaCrew, type: ExtendedMediaType = 'show') {
  return renderComponent(CastList, {
    props: { cast: crew.cast, crew, slug: 'silo', type },
  });
}

const personLinks = () =>
  screen
    .getAllByRole('link')
    .map((link) => new URL((link as HTMLAnchorElement).href))
    .map((url) => url.searchParams.get('return_to') ?? '')
    .filter((path) => path.startsWith('/people/'));

describe('CastList', () => {
  it('should show the actors when the title has a cast', async () => {
    renderCastList(ShowSiloPeopleMappedMock);

    await waitFor(() => expect(screen.getByText('Actors')).toBeInTheDocument());
    expect(screen.getByText('Juliette Nichols')).toBeInTheDocument();
    expect(screen.queryByText('Crew')).not.toBeInTheDocument();
  });

  it('should show the crew when the title has no cast', async () => {
    renderCastList(CREW_ONLY);

    await waitFor(() => expect(screen.getByText('Crew')).toBeInTheDocument());
    expect(screen.queryByText('Actors')).not.toBeInTheDocument();
    expect(personLinks().at(0)).toBe(`/people/${CREATOR}?shows=created+by`);
  });

  it('should open the show credits of a crew member from an episode', async () => {
    renderCastList(CREW_ONLY, 'episode');

    await waitFor(() => expect(screen.getByText('Crew')).toBeInTheDocument());
    expect(personLinks().at(0)).toBe(`/people/${CREATOR}?shows=created+by`);
  });

  it.each([
    ['show', 'shows'],
    ['episode', 'shows'],
    ['movie', 'movies'],
  ] as const)(
    'should open the acting credits of an actor from a %s',
    async (type, param) => {
      renderCastList(ShowSiloPeopleMappedMock, type);

      await waitFor(() =>
        expect(screen.getByText('Actors')).toBeInTheDocument(),
      );
      expect(personLinks().at(0)).toBe(
        `/people/rebecca-ferguson?${param}=acting`,
      );
    },
  );

  it('should show nothing when the title has no cast and no crew', () => {
    const { container } = renderCastList(EMPTY_CREW);

    expect(container.querySelector('.section-list-container')).toBeNull();
  });
});
