import { mapToPersonSummary } from '$lib/requests/_internal/mapToPersonSummary.ts';
import { PersonFergusonResponseMock } from '$mocks/data/people/response/PersonFergusonResponseMock.ts';
import { PersonGrantResponseMock } from '$mocks/data/people/response/PersonGrantResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { waitFor } from '@testing-library/svelte';
import { delay, http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { useRecommendedPeople } from './useRecommendedPeople.ts';

const PEOPLE_URL = 'http://localhost/recommendations/people';
const HIDE_URL = `${PEOPLE_URL}/hugh-grant/hide`;
const grant = mapToPersonSummary(PersonGrantResponseMock);

function stubServer({ status = 204 } = {}) {
  let isHidden = false;
  let reads = 0;
  const calls: string[] = [];

  server.use(
    http.get(PEOPLE_URL, () => {
      reads += 1;
      return HttpResponse.json({
        source: 'taste',
        people: [PersonGrantResponseMock, PersonFergusonResponseMock]
          .filter(({ ids }) => !(isHidden && ids.slug === 'hugh-grant'))
          .map((person) => ({
            person,
            role: 'acting',
            watched_count: 3,
            titles: [],
          })),
      });
    }),
    http.post(HIDE_URL, async () => {
      await delay(30);
      calls.push('hide');
      isHidden = status === 204;
      return new HttpResponse(null, { status });
    }),
    http.delete(HIDE_URL, () => {
      calls.push('undo');
      isHidden = false;
      return new HttpResponse(null, { status: 204 });
    }),
  );

  return { reads: () => reads, calls };
}

async function renderPeople() {
  const store = await renderStore(() =>
    useRecommendedPeople({ source: 'test' }),
  );
  const names: string[][] = [];
  store.recommended.subscribe(({ people }) =>
    names.push(people.map(({ person }) => person.name)),
  );
  await waitFor(() => expect(names.at(-1)).toHaveLength(2));

  return { ...store, names };
}

describe('store: useRecommendedPeople', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should keep a hidden person in place after the list is refreshed', async () => {
    const { reads } = stubServer();
    const { names, hiddenIds, setHidden } = await renderPeople();

    await setHidden(grant, true);
    await waitFor(() => expect(reads()).toBeGreaterThan(1));

    expect(hiddenIds.getValue().has(grant.id)).toBe(true);
    expect(names.at(-1)).toHaveLength(2);
  });

  it('should bring a hidden person back on undo', async () => {
    stubServer();
    const { hiddenIds, setHidden } = await renderPeople();

    await setHidden(grant, true);
    await setHidden(grant, false);

    expect(hiddenIds.getValue().size).toBe(0);
  });

  it('should show the person again when hiding fails', async () => {
    stubServer({ status: 400 });
    const { hiddenIds, setHidden } = await renderPeople();

    await setHidden(grant, true);

    expect(hiddenIds.getValue().size).toBe(0);
  });

  it('should send a quick undo after the hide is saved', async () => {
    const { calls } = stubServer();
    const { hiddenIds, setHidden } = await renderPeople();

    const first = setHidden(grant, true);
    setHidden(grant, false);
    await first;

    expect(calls).toEqual(['hide', 'undo']);
    expect(hiddenIds.getValue().size).toBe(0);
  });
});
