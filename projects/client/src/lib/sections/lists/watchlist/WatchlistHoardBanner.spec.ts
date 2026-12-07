import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import WatchlistHoardBanner from './WatchlistHoardBanner.svelte';

const MINUTES_PER_DAY = 24 * 60;

const base = {
  itemCount: 200,
  pace: null,
  shortestFirstUrl: '/users/me/watchlist?sort_by=runtime&sort_how=asc',
};

const vip = {
  forYouUrl: '/users/me/watchlist?sort_by=for_you&sort_how=desc',
  cleanUpUrl: '/users/me/watchlist?sort_by=cleanup&sort_how=desc',
};

const expanded = { ...base, minutes: 400 * MINUTES_PER_DAY };
const condensed = { ...base, minutes: 60, itemCount: 2 };

describe('component: WatchlistHoardBanner', () => {
  beforeEach(() => {
    setAuthorization(true);
    localStorage.setItem('trakt-watchlist-hoard-collapsed', 'false');
  });

  it('should offer shortest first to someone without VIP sorts', async () => {
    renderComponent(WatchlistHoardBanner, { props: expanded });

    expect(await screen.findByText('Shortest first')).toBeInTheDocument();
    expect(screen.queryByText('For you')).toBeNull();
    expect(screen.queryByText('Clean up')).toBeNull();
  });

  it('should replace shortest first with for you for VIP sorts', async () => {
    renderComponent(WatchlistHoardBanner, { props: { ...expanded, ...vip } });

    const forYou = await screen.findByText('For you');

    expect(forYou.closest('a')).toHaveAttribute('href', vip.forYouUrl);
    expect(screen.queryByText('Shortest first')).toBeNull();
    expect(screen.getByText('Clean up')).toBeInTheDocument();
  });

  it('should keep for you and clean up in the condensed banner', async () => {
    renderComponent(WatchlistHoardBanner, { props: { ...condensed, ...vip } });

    expect(await screen.findByText('For you')).toBeInTheDocument();
    expect(screen.getByText('Clean up')).toBeInTheDocument();
  });

  it('should show no actions in the condensed banner without VIP sorts', async () => {
    renderComponent(WatchlistHoardBanner, { props: condensed });

    await screen.findByText('Cozy');

    expect(screen.queryByText('Shortest first')).toBeNull();
    expect(screen.queryByText('For you')).toBeNull();
  });
});
