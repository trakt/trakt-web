import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type { SeasonRecap } from '$lib/requests/models/SeasonRecap.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fireEvent, screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RecapEarlierSeasons from './RecapEarlierSeasons.svelte';

const { track } = vi.hoisted(() => ({ track: vi.fn() }));

vi.mock('$lib/features/analytics/useTrack.ts', () => ({
  useTrack: (event: string) => ({ track: () => track(event) }),
}));

const SHOW = {
  cover: { url: { medium: 'https://example.com/cover.jpg' } },
} as unknown as ShowEntry;

const FIRST: SeasonRecap = {
  season: 1,
  summary: 'The keeper finds the lamp.',
  keyPoints: [],
  lines: [],
  attribution: null,
  chapters: [{ key: 'recap-chapter-0', title: 'The storm', body: 'It rains.' }],
  hasStory: true,
  scenes: {
    season: 1,
    moments: [
      {
        key: 'recap-moment-1-0',
        text: 'The lamp goes out.',
        episode: { number: 2, title: 'The Lamp' },
        still: null,
      },
    ],
    standings: [
      {
        key: 'recap-standing-1-0',
        about: 'Ann',
        text: 'leaves the island.',
        portraits: [],
        still: null,
      },
    ],
  },
};

const render = (recaps: SeasonRecap[] | undefined) => {
  const onPlay = vi.fn();
  renderComponent(RecapEarlierSeasons, {
    props: {
      show: SHOW,
      seasons: [
        { number: 1, episodes: { aired: 8, count: 8 } },
      ] as unknown as Season[],
      segments: [{ season: 1, text: 'The whole first season in words.' }],
      recaps,
      onPlay,
    },
  });
  return { onPlay };
};

const open = async () =>
  fireEvent.click(await screen.findByRole('button', { name: /Season 1/ }));

describe('RecapEarlierSeasons', () => {
  beforeEach(() => track.mockClear());

  it('should show the events, standings and chapters of an opened season', async () => {
    render([FIRST]);
    expect(screen.queryByText('The lamp goes out.')).not.toBeInTheDocument();

    await open();

    expect(screen.getByText('The keeper finds the lamp.')).toBeInTheDocument();
    expect(screen.getByText(/The Lamp/)).toBeInTheDocument();
    expect(screen.getByText('leaves the island.')).toBeInTheDocument();
    expect(screen.getByText('The storm')).toBeInTheDocument();
    expect(track).toHaveBeenCalledWith(AnalyticsEvent.RecapChapter);
  });

  it('should play from an event of an earlier season', async () => {
    const { onPlay } = render([FIRST]);
    await open();
    await fireEvent.click(
      screen.getByRole('button', { name: /The lamp goes out/ }),
    );

    expect(onPlay).toHaveBeenCalledWith('recap-moment-1-0');
  });

  it.each([
    ['has no pictures', [{ ...FIRST, scenes: null }]],
    ['has no recap', []],
    ['is still loading', undefined],
  ])('should show the story text when the season %s', async (_, recaps) => {
    render(recaps);
    await open();

    expect(
      screen.getByText('The whole first season in words.'),
    ).toBeInTheDocument();
  });
});
