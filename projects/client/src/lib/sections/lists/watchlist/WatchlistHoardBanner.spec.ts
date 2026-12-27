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

  it('should offer watch with when it is switched on', async () => {
    renderComponent(WatchlistHoardBanner, {
      props: { ...base, ...vip, watchWithUrl: '/watch-with' },
    });

    expect(await screen.findByText('Watch with')).toBeInTheDocument();
  });

  it('should leave watch with out when it is switched off', async () => {
    renderComponent(WatchlistHoardBanner, { props: { ...base, ...vip } });

    expect(await screen.findByText('Clean up')).toBeInTheDocument();
    expect(screen.queryByText('Watch with')).toBeNull();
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
  it('should count the nights of watching to drop a level', async () => {
    renderComponent(WatchlistHoardBanner, {
      props: { ...base, minutes: 473 * 120, pace: 120 },
    });

    expect(
      await screen.findByText('109 nights of watching to drop to Binger'),
    ).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-label',
      'Watching progress towards Binger',
    );
  });

  it('should aim a cozy list at an empty list', async () => {
    renderComponent(WatchlistHoardBanner, {
      props: { ...base, minutes: 18 * 120, pace: 120 },
    });

    expect(
      await screen.findByText('18 nights to an empty list'),
    ).toBeInTheDocument();
    expect(screen.getByText('Empty')).toBeInTheDocument();
  });

  it('should count titles without a bar for a list over the item limit', async () => {
    renderComponent(WatchlistHoardBanner, {
      props: { ...base, itemCount: 5312 },
    });

    expect(
      await screen.findByText(
        'Watch or remove 313 titles to leave Legendary hoarder',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});
