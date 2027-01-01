import { goto } from '$app/navigation';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { RealityCheckVariant } from '$lib/requests/models/RealityCheckVariant.ts';
import { selectRealityCheck } from '$lib/utils/reality/selectRealityCheck.ts';
import { toLoadableDocumentaryCheck } from '$lib/utils/reality/toLoadableDocumentaryCheck.ts';
import { toLoadableData } from '$lib/utils/requests/toLoadableData.ts';
import { LoreV2ResponseMock } from '$mocks/data/summary/lore/response/LoreV2ResponseMock.ts';
import { RealityCheckPublicMappedMock } from '$mocks/data/summary/reality-check/mapped/RealityCheckPublicMappedMock.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import {
  QueryClient,
  QueryObserver,
  type QueryObserverResult,
} from '@tanstack/query-core';
import { fireEvent, screen } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { createRawSnippet } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LoreDrawerHost from './LoreDrawerHost.svelte';

const URL = 'http://localhost/v3/movies/the-keeper/lore/v2';
const MOVIE = {
  id: 77,
  slug: 'the-keeper',
  title: 'The Keeper',
  type: 'movie',
  cover: { url: { medium: 'https://example.com/cover.jpg' } },
} as unknown as MovieEntry;

const fallback = createRawSnippet(() => ({
  render: () => '<p>first version</p>',
}));

const [island, keeper] = LoreV2ResponseMock.chapters;

function serve(body: unknown) {
  server.use(
    http.get(URL, () => HttpResponse.json(body as Record<string, unknown>)),
    http.get(
      'http://localhost/v3/movies/the-keeper/lore',
      () => new HttpResponse(null, { status: 404 }),
    ),
  );
}

const toProps = (realityCheck?: RealityCheckVariant | null) => ({
  media: MOVIE,
  realityCheck,
  onClose: () => {},
  fallback,
});

const render = (realityCheck?: RealityCheckVariant | null) =>
  renderComponent(LoreDrawerHost, { props: toProps(realityCheck) });

const REAL_EVENTS_LORE = {
  ...LoreV2ResponseMock,
  source: 'real_events',
  chapters: [{ ...island, title: 'The record', form: 'compare' }, island],
};

const toFailedRealityCheck = async () => {
  const observer = new QueryObserver<never>(new QueryClient(), {
    queryKey: ['reality-check'],
    queryFn: () => Promise.reject(new Error('unreachable')),
    retry: false,
  });
  const query = await new Promise<QueryObserverResult<never>>((resolve) =>
    observer.subscribe((result) => result.isError && resolve(result)),
  );

  return selectRealityCheck({
    story: toLoadableData({ isAuthorized: true, query }),
    documentary: toLoadableDocumentaryCheck({
      isAuthorized: true,
      isDocumentary: true,
      query,
    }),
  });
};

const findChapter = (name: RegExp) => screen.findByRole('button', { name });

const openIsland = async () =>
  fireEvent.click(await screen.findByRole('button', { name: /^The island/ }));

describe('LoreDrawerHost', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('should show the first version when the title has no lore', async () => {
    server.use(http.get(URL, () => new HttpResponse(null, { status: 404 })));

    render();

    expect(await screen.findByText('first version')).toBeTruthy();
  });

  it('should keep a story chapter closed until asked', async () => {
    serve(LoreV2ResponseMock);

    render();

    await screen.findByRole('button', { name: /^The island/ });
    expect(screen.queryByText('The keeper')).toBeNull();
    expect(screen.queryByText('What he never said.')).toBeNull();

    await fireEvent.click(
      screen.getByRole('button', {
        name: 'Show it anyway: 1 hidden to avoid spoilers',
      }),
    );
    expect(screen.queryByText('It was never sent.')).toBeNull();
    await fireEvent.click(await findChapter(/^The keeper/));

    expect(await screen.findByText('It was never sent.')).toBeTruthy();
  });

  it('should tell a viewer without VIP how much more there is', async () => {
    serve({
      ...LoreV2ResponseMock,
      chapters: [
        {
          ...island,
          entries: island?.entries.slice(0, 1),
          entryCount: 5,
          locked: true,
        },
      ],
    });

    render();
    await openIsland();

    expect(await screen.findByText('Nothing grows on it.')).toBeTruthy();
    expect(screen.getByText('4 more with VIP')).toBeTruthy();
    expect(screen.queryByText('There are ninety nine of them.')).toBeNull();
  });

  it('should count hidden chapters without their titles', async () => {
    serve({
      ...LoreV2ResponseMock,
      chapters: [
        island,
        { ...keeper, title: 'The film and the facts', form: 'compare' },
        keeper,
      ],
    });

    render();
    await findChapter(/^The island/);

    expect(
      screen.getByRole('button', {
        name: 'Show it anyway: 2 hidden to avoid spoilers',
      }),
    ).toBeTruthy();
    expect(screen.queryByText('The film and the facts')).toBeNull();
  });

  it('should hold the chapters back while Reality Check loads', async () => {
    serve(REAL_EVENTS_LORE);

    render(undefined);

    await expect(findChapter(/^The island/)).rejects.toThrow();
    expect(document.querySelector('.trakt-lore-skeleton')).toBeTruthy();
  });

  it('should leave comparisons to Reality Check when there is one', async () => {
    serve(REAL_EVENTS_LORE);

    render(RealityCheckPublicMappedMock);
    await findChapter(/^The island/);

    expect(screen.queryByRole('button', { name: /^The record/ })).toBeNull();
  });

  it('should show comparisons when there is no Reality Check', async () => {
    serve(REAL_EVENTS_LORE);

    render(null);

    expect(await findChapter(/^The record/)).toBeTruthy();
  });

  it('should show comparisons when Reality Check fails', async () => {
    serve(REAL_EVENTS_LORE);
    const realityCheck = await toFailedRealityCheck();

    expect(realityCheck).toBeNull();
    render(realityCheck);

    expect(await findChapter(/^The record/)).toBeTruthy();
  });

  it('should leave no opening line behind when there is none', async () => {
    serve({ ...LoreV2ResponseMock, openingLine: null });

    render();

    await screen.findByRole('button', { name: /^The island/ });
    expect(document.querySelector('.lore-opening')).toBeNull();
  });

  it('should count the entries of a chapter without a teaser', async () => {
    serve({
      ...LoreV2ResponseMock,
      chapters: [{ ...island, teaser: null }, keeper],
    });

    render();

    const row = await screen.findByRole('button', {
      name: /^The island/,
    });
    expect(row.textContent).toContain('2 entries');
  });

  it('should open on the topic in the link', async () => {
    window.history.replaceState(null, '', '/?topic=chapter-0');
    serve(LoreV2ResponseMock);

    render();

    expect(await screen.findByText('Nothing grows on it.')).toBeTruthy();
  });

  it('should open the list when the topic in the link is hidden', async () => {
    window.history.replaceState(null, '', '/?topic=chapter-1');
    serve(LoreV2ResponseMock);

    render();

    expect(await findChapter(/^The island/)).toBeTruthy();
    expect(screen.queryByText('It was never sent.')).toBeNull();
  });

  it('should put the open topic in the link', async () => {
    serve(LoreV2ResponseMock);

    render();
    await openIsland();

    expect(String(vi.mocked(goto).mock.lastCall?.[0])).toContain(
      'topic=chapter-0',
    );
  });
});
