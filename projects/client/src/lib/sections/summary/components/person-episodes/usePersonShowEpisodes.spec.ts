import { PersonFergusonSiloEpisodesMappedMock } from '$mocks/data/people/mapped/PersonFergusonSiloEpisodesMappedMock.ts';
import { PersonFergusonResponseMock } from '$mocks/data/people/response/PersonFergusonResponseMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { filter, firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { usePersonShowEpisodes } from './usePersonShowEpisodes.ts';

describe('store: usePersonShowEpisodes', () => {
  const target = valueObservable({
    slug: PersonFergusonResponseMock.ids.slug,
    showSlug: ShowSiloResponseMock.ids.slug,
  });

  it('should load the episodes the person is credited on', async () => {
    const { episodes } = await renderStore(() => usePersonShowEpisodes(target));

    const loaded = await firstValueFrom(
      episodes.pipe(filter((value) => value.length > 0)),
    );
    expect(loaded).toEqual(PersonFergusonSiloEpisodesMappedMock);
  });

  it('should only show the role of the requested position', async () => {
    const { episodes } = await renderStore(() =>
      usePersonShowEpisodes(
        valueObservable({
          slug: PersonFergusonResponseMock.ids.slug,
          showSlug: ShowSiloResponseMock.ids.slug,
          position: 'directing' as const,
        }),
      ),
    );

    const loaded = await firstValueFrom(
      episodes.pipe(filter((value) => value.length > 0)),
    );
    expect(loaded.at(0)?.characters).toEqual([]);
    expect(loaded.at(0)?.jobs).toEqual({ directing: ['Director'] });
  });

  it('should load the show the episodes belong to', async () => {
    const { show } = await renderStore(() => usePersonShowEpisodes(target));

    const loaded = await firstValueFrom(
      show.pipe(filter((value) => value != null)),
    );
    expect(loaded).toEqual(ShowSiloMappedMock);
  });
});
