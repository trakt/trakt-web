import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloSeasonsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloSeasonsMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import EpisodeDrawerHost from './EpisodeDrawerHost.svelte';

const { track } = vi.hoisted(() => ({ track: vi.fn() }));

vi.mock('$lib/features/analytics/useTrack.ts', () => ({
  useTrack: (event: string) => ({
    track: (data?: unknown) => track(event, data),
  }),
}));

const props = {
  show: ShowSiloMappedMock,
  seasons: ShowSiloSeasonsMappedMock,
  season: 1,
  episode: 3,
  onClose: vi.fn(),
};

function eventsOf(event: string) {
  return track.mock.calls
    .filter(([name]) => name === event)
    .map(([, data]) => data);
}

describe('EpisodeDrawerHost telemetry', () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn();
    track.mockClear();
  });

  it('should report the tab someone switches to', async () => {
    renderComponent(EpisodeDrawerHost, { props });

    await userEvent.click(await screen.findByRole('tab', { name: 'Reviews' }));
    await userEvent.click(screen.getByRole('tab', { name: 'Episodes' }));

    expect(eventsOf(AnalyticsEvent.EpisodeTab)).toEqual([
      { tab: 'reviews' },
      { tab: 'episodes' },
    ]);
  });

  it('should not report a tab or a switch on open', async () => {
    renderComponent(EpisodeDrawerHost, { props });
    await screen.findByRole('tab', { name: 'Reviews' });

    expect(eventsOf(AnalyticsEvent.EpisodeTab)).toEqual([]);
    expect(eventsOf(AnalyticsEvent.EpisodeSwitch)).toEqual([]);
  });

  it('should report one switch when the drawer moves to another episode', async () => {
    const { rerender } = renderComponent(EpisodeDrawerHost, { props });
    await screen.findByRole('tab', { name: 'Reviews' });

    await rerender({ props: { props: { ...props, episode: 4 } } });

    expect(screen.getByText('S1 • E4')).toBeInTheDocument();
    expect(eventsOf(AnalyticsEvent.EpisodeSwitch)).toEqual([undefined]);
  });
});
