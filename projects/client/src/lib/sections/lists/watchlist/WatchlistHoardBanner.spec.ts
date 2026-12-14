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

  it('should show the time to go with the pace, date and nonstop values in bold', async () => {
    renderComponent(WatchlistHoardBanner, {
      props: { ...base, pace: 126, minutes: 126 * 487 },
    });

    expect(await screen.findByText('16 months')).toBeInTheDocument();
    expect(screen.getByText('to go')).toBeInTheDocument();
    expect(screen.getByText('2h 6m').tagName).toBe('STRONG');
    expect(screen.getByText(/^\w{3} \d{4}$/).tagName).toBe('STRONG');
    expect(screen.getByText(/^42d \d+h$/).tagName).toBe('STRONG');
  });

  it('should count the time to go at 2 hours a night without a pace', async () => {
    renderComponent(WatchlistHoardBanner, { props: base });

    expect(await screen.findByText('to go')).toBeInTheDocument();
    expect(screen.getByText('2h').tagName).toBe('STRONG');
  });

  it('should name the tier on its tag', async () => {
    renderComponent(WatchlistHoardBanner, {
      props: { ...base, minutes: 473 * 120, pace: 120 },
    });

    expect(await screen.findAllByText('Marathoner')).not.toHaveLength(0);
  });

  it('should show only the tag for a legendary list over both limits', async () => {
    renderComponent(WatchlistHoardBanner, {
      props: { ...base, itemCount: 5312, minutes: 15_000 * 120, pace: 120 },
    });

    expect(await screen.findAllByText('Legendary hoarder')).not.toHaveLength(0);
    expect(screen.queryByText(/Watch or remove/)).toBeNull();
    expect(screen.queryByText(/nights/)).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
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
