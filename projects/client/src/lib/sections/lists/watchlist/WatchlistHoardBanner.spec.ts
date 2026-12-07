import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import WatchlistHoardBanner from './WatchlistHoardBanner.svelte';

const MINUTES_PER_DAY = 24 * 60;

const base = {
  itemCount: 200,
  pace: null,
  minutes: 400 * MINUTES_PER_DAY,
  allUrl: '/users/me/watchlist',
  shortestFirstUrl: '/users/me/watchlist?sort_by=runtime&sort_how=asc',
};

const vip = {
  forYouUrl: '/users/me/watchlist?sort_by=for_you&sort_how=desc',
  cleanUpUrl: '/users/me/watchlist?sort_by=cleanup&sort_how=desc',
};

describe('component: WatchlistHoardBanner', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should offer all and shortest to someone without VIP sorts', async () => {
    renderComponent(WatchlistHoardBanner, { props: base });

    expect(await screen.findByText('Shortest')).toBeInTheDocument();
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.queryByText('For you')).toBeNull();
    expect(screen.queryByText('Clean up')).toBeNull();
  });

  it('should offer all, for you and clean up for VIP sorts', async () => {
    renderComponent(WatchlistHoardBanner, { props: { ...base, ...vip } });

    const forYou = await screen.findByText('For you');

    expect(forYou.closest('a')).toHaveAttribute('href', vip.forYouUrl);
    expect(screen.getByText('Clean up').closest('a')).toHaveAttribute(
      'href',
      vip.cleanUpUrl,
    );
    expect(screen.getByText('All').closest('a')).toHaveAttribute(
      'href',
      base.allUrl,
    );
    expect(screen.queryByText('Shortest')).toBeNull();
  });

  it('should leave clean up out when it is switched off', async () => {
    renderComponent(WatchlistHoardBanner, {
      props: { ...base, forYouUrl: vip.forYouUrl },
    });

    expect(await screen.findByText('For you')).toBeInTheDocument();
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.queryByText('Clean up')).toBeNull();
    expect(screen.queryByText('Shortest')).toBeNull();
  });

  it('should select the segment that matches the current sort', async () => {
    renderComponent(WatchlistHoardBanner, {
      props: { ...base, ...vip, sortBy: 'cleanup', sortHow: 'desc' },
    });

    const cleanUp = await screen.findByText('Clean up');

    expect(cleanUp.closest('a')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('All').closest('a')).toHaveAttribute(
      'aria-checked',
      'false',
    );
  });

  it('should select all when the sort has no segment of its own', async () => {
    renderComponent(WatchlistHoardBanner, {
      props: { ...base, ...vip, sortBy: 'runtime', sortHow: 'asc' },
    });

    const all = await screen.findByText('All');

    expect(all.closest('a')).toHaveAttribute('aria-checked', 'true');
    expect(screen.queryByText('Shortest')).toBeNull();
  });

  it('should show the time to go with the date and pace line', async () => {
    renderComponent(WatchlistHoardBanner, {
      props: { ...base, pace: 126, minutes: 126 * 487 },
    });

    expect(await screen.findByText('16 months')).toBeInTheDocument();
    expect(screen.getByText('to go')).toBeInTheDocument();
    expect(screen.getByText(/ · 2h 6m a night$/)).toBeInTheDocument();
  });

  it('should count the time to go at 2 hours a night without a pace', async () => {
    renderComponent(WatchlistHoardBanner, { props: base });

    expect(await screen.findByText('to go')).toBeInTheDocument();
    expect(screen.queryByText('nonstop')).toBeNull();
    expect(screen.getByText(/ · 2 h a night$/)).toBeInTheDocument();
  });
});
