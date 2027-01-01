import type { SeasonRecap } from '$lib/requests/models/SeasonRecap.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fireEvent, screen } from '@testing-library/svelte';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import RecapPlayerDrawer from './RecapPlayerDrawer.svelte';
import type { RecapPlayerDrawerProps } from './RecapPlayerDrawerProps.ts';

const { isSpoilerHidden } = vi.hoisted(() => ({
  isSpoilerHidden: { current: false },
}));

vi.mock('../../recap/useRecapSpoilerGuard.ts', () => ({
  useRecapSpoilerGuard: () => ({
    isSpoilerHidden: of(isSpoilerHidden.current),
    watched: of(1),
  }),
}));

const props: RecapPlayerDrawerProps = {
  recap: {
    season: 1,
    summary: 'The keeper lights the lamp.',
    chapters: [],
    hasStory: false,
  } as unknown as SeasonRecap,
  scenes: { season: 1, moments: [], standings: [] },
  show: {
    id: 77,
    slug: 'the-keeper',
    title: 'The Keeper',
    type: 'show',
    cover: { url: { medium: 'https://example.com/cover.jpg' } },
  } as unknown as ShowEntry,
  seasons: [
    { number: 1, episodes: { aired: 4, count: 4 } },
  ] as unknown as RecapPlayerDrawerProps['seasons'],
  isVip: false,
  onClose: () => {},
};

describe('RecapPlayerDrawer', () => {
  it('should offer to play right away when the season is watched', async () => {
    isSpoilerHidden.current = false;
    renderComponent(RecapPlayerDrawer, { props });

    expect(
      await screen.findByRole('button', { name: 'Play recap' }),
    ).toBeInTheDocument();
  });

  it('should offer to play only after spoilers are allowed', async () => {
    isSpoilerHidden.current = true;
    renderComponent(RecapPlayerDrawer, { props });

    const showAnyway = await screen.findByRole('button', {
      name: 'Show it anyway',
    });
    expect(
      screen.queryByRole('button', { name: 'Play recap' }),
    ).not.toBeInTheDocument();

    await fireEvent.click(showAnyway);
    expect(
      await screen.findByRole('button', { name: 'Play recap' }),
    ).toBeInTheDocument();
  });
});
