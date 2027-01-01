import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { LoreV2ResponseMock } from '$mocks/data/summary/lore/response/LoreV2ResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { screen } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { createRawSnippet } from 'svelte';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LorePill from './LorePill.svelte';

const user = vi.hoisted(() => ({ finished: 0 }));

vi.mock(
  import('$lib/features/auth/stores/useUser.ts'),
  async (importOriginal) => {
    const { useUser } = await importOriginal();

    return {
      useUser: () =>
        ({
          ...useUser(),
          history: of({
            movies: new Map(),
            shows: new Map([
              [
                77,
                {
                  episodes: Array.from({ length: user.finished }, (_, id) => ({
                    season: 1,
                    episodeId: id,
                  })),
                },
              ],
            ]),
          }),
        }) as unknown as ReturnType<typeof useUser>,
    };
  },
);

const URL = 'http://localhost/v3/shows/the-keeper/lore/v2';
const SHOW = {
  id: 77,
  slug: 'the-keeper',
  title: 'The Keeper',
  type: 'show',
} as unknown as ShowEntry;
const SEASONS = [{ number: 1, episodes: { aired: 3 } }] as unknown as Season[];

const fallback = createRawSnippet(() => ({
  render: () => '<p>first version</p>',
}));

const render = () =>
  renderComponent(LorePill, {
    props: { media: SHOW, seasons: SEASONS, fallback },
  });

describe('LorePill', () => {
  beforeEach(() => {
    user.finished = 0;
  });

  it('should show the first version when the title has no lore', async () => {
    server.use(http.get(URL, () => new HttpResponse(null, { status: 404 })));

    render();

    expect(await screen.findByText('first version')).toBeTruthy();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('should count the chapters that are open', async () => {
    server.use(http.get(URL, () => HttpResponse.json(LoreV2ResponseMock)));

    render();

    const pill = await screen.findByRole('link', {
      name: 'Open Before you watch for The Keeper',
    });
    expect(pill.textContent).toContain('1 thing to know');
    expect(screen.queryByText('first version')).toBeNull();
  });

  it('should not count open chapters that need VIP', async () => {
    user.finished = 3;
    const [first, second] = LoreV2ResponseMock.chapters;
    server.use(
      http.get(URL, () =>
        HttpResponse.json({
          ...LoreV2ResponseMock,
          chapters: [first, { ...second, locked: true }],
        }),
      ),
    );

    render();

    const pill = await screen.findByRole('link', { name: /The Keeper/ });
    expect(pill.textContent).toContain('1 thing to know');
  });

  it('should stay on a show the viewer already started', async () => {
    user.finished = 3;
    server.use(http.get(URL, () => HttpResponse.json(LoreV2ResponseMock)));

    render();

    const pill = await screen.findByRole('link', { name: /The Keeper/ });
    expect(pill.textContent).toContain('2 things to know');
  });
});
