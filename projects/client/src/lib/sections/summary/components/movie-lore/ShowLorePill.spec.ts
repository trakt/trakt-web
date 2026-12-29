import type { Season } from '$lib/requests/models/Season.ts';
import { ShowLoreVipResponseMock } from '$mocks/data/summary/show-lore/response/ShowLoreVipResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ShowLorePill from './ShowLorePill.svelte';

const user = vi.hoisted(() => ({
  history: null as { shows: Map<number, unknown> } | null,
}));

vi.mock(
  import('$lib/features/auth/stores/useUser.ts'),
  async (importOriginal) => {
    const { useUser } = await importOriginal();

    return {
      useUser: () =>
        ({ ...useUser(), history: of(user.history) }) as ReturnType<
          typeof useUser
        >,
    };
  },
);

const URL = 'http://localhost/v3/shows/blade-runner-2099/lore';
const SHOW = {
  id: 77,
  slug: 'blade-runner-2099',
  title: 'Blade Runner 2099',
  type: 'show' as const,
};
const SEASONS = [
  { number: 1, episodes: { aired: 3 } },
  { number: 2, episodes: { aired: 4 } },
] as unknown as Season[];

function watched(playsPerSeason: ReadonlyArray<[number, number]>) {
  user.history = {
    shows: new Map([[SHOW.id, { playsPerSeason: new Map(playsPerSeason) }]]),
  };
}

function render() {
  return renderComponent(ShowLorePill, {
    props: { show: SHOW, seasons: SEASONS },
  });
}

const PILL = { name: 'Open Before you watch for Blade Runner 2099' };

describe('ShowLorePill', () => {
  beforeEach(() => {
    user.history = null;
    server.use(http.get(URL, () => HttpResponse.json(ShowLoreVipResponseMock)));
  });

  it('should show the pill to a viewer without watch history', async () => {
    render();

    expect(await screen.findByRole('link', PILL)).toBeTruthy();
  });

  it('should show the pill while season 1 is only partly watched', async () => {
    watched([[1, 2]]);

    render();

    expect(await screen.findByRole('link', PILL)).toBeTruthy();
  });

  it('should show the pill when a later season is watched but season 1 is not', async () => {
    watched([[2, 4]]);

    render();

    expect(await screen.findByRole('link', PILL)).toBeTruthy();
  });

  it('should hide the pill once every episode of season 1 is watched', async () => {
    watched([[1, 3]]);

    render();

    await waitFor(() => expect(screen.queryByRole('status')).toBeNull());
    expect(screen.queryByRole('link', PILL)).toBeNull();
  });
});
