import type { ShareThreadItem } from '$lib/requests/models/ShareThreadItem.ts';
import { ShareFriendsMappedMock } from '$mocks/data/shares/mapped/ShareFriendsMappedMock.ts';
import { ShareThreadMappedMock } from '$mocks/data/shares/mapped/ShareThreadMappedMock.ts';
import { UserHistoryMappedMock } from '$mocks/data/users/mapped/UserHistoryMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { SPOILER_CLASS_NAME } from '$lib/features/spoilers/constants.ts';
import { screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import ThreadItemCard from './ThreadItemCard.svelte';

const friend = ShareFriendsMappedMock[0]!.user;

const itemWithKey = (key: string): ShareThreadItem => {
  const item = ShareThreadMappedMock.find((candidate) => candidate.key === key);
  if (!item) throw new Error(`No item ${key} in the thread mock`);

  return item;
};

const itemWhere = (predicate: (item: ShareThreadItem) => boolean) => {
  const item = ShareThreadMappedMock.find(predicate);
  if (!item) throw new Error('No matching item in the thread mock');

  return item;
};

describe('ThreadItemCard', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should open a received title with the share code of the friend', async () => {
    const item = itemWhere(
      ({ direction, openedAt }) => direction === 'received' && !openedAt,
    );

    renderComponent(ThreadItemCard, { props: { item, friend } });

    await waitFor(() => {
      const link = screen.getByRole('link');
      expect(link.getAttribute('href')).toContain(`share=${item.shareCode}`);
    });
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('should show a sent title as not opened yet', async () => {
    const item = itemWhere(
      ({ direction, openedAt }) => direction === 'sent' && !openedAt,
    );

    renderComponent(ThreadItemCard, { props: { item, friend } });

    await waitFor(() => {
      expect(screen.getByText('Not opened yet')).toBeInTheDocument();
    });
    expect(screen.getByRole('link').getAttribute('href')).not.toContain(
      'share=',
    );
  });

  it('should show a sent title as opened once the friend opened it', async () => {
    const item = itemWhere(
      ({ direction, openedAt }) => direction === 'sent' && !!openedAt,
    );

    renderComponent(ThreadItemCard, { props: { item, friend } });

    await waitFor(() => {
      expect(screen.getByLabelText(/^Opened /)).toBeInTheDocument();
    });
  });

  it('should date a received link share by when it was opened', async () => {
    const item = {
      ...itemWhere(({ direction }) => direction === 'received'),
      sentAt: null,
      openedAt: new Date('2024-11-20T13:00:00.000Z'),
    };

    renderComponent(ThreadItemCard, { props: { item, friend } });

    await waitFor(() => {
      expect(screen.getByText('Nov 20')).toBeInTheDocument();
    });
  });

  it('should have no date for a share that was never sent or opened', async () => {
    const item = {
      ...itemWhere(({ direction }) => direction === 'received'),
      sentAt: null,
      openedAt: null,
    };

    renderComponent(ThreadItemCard, { props: { item, friend } });

    await waitFor(() => {
      expect(screen.getByText(/ sent/)).toBeInTheDocument();
    });
    expect(screen.queryByText(/^[A-Z][a-z]{2} \d{1,2}$/)).toBeNull();
  });

  it('should show the full take of the sharer on a sent title', async () => {
    const item = itemWithKey('sent-episode-183593-3-1');

    renderComponent(ThreadItemCard, { props: { item, friend } });

    await waitFor(() => {
      expect(screen.getByLabelText('Rated 4.5')).toBeInTheDocument();
    });
    expect(screen.getAllByAltText('Heart eyes').length).toBeGreaterThan(0);
  });

  it('should show the take of the sharer on a received title', async () => {
    const item = itemWithKey('received-movie-285613');

    renderComponent(ThreadItemCard, { props: { item, friend } });

    await waitFor(() => {
      expect(screen.getByLabelText('Rated 4')).toBeInTheDocument();
    });
  });

  it('should not mark a title only the sharer watched', async () => {
    const item = itemWithKey('received-movie-285613');
    expect(item.opinion?.watched).toBe(true);

    renderComponent(ThreadItemCard, { props: { item, friend } });

    await screen.findByLabelText('Rated 4');
    await expect(
      screen.findByLabelText('Watched', undefined, { timeout: 300 }),
    ).rejects.toThrow();
  });

  it.each(['received', 'sent'] as const)(
    'should mark a %s title you watched, whatever the sharer did',
    async (direction) => {
      const [watchedId] = UserHistoryMappedMock.movies.keys();
      const base = itemWithKey('received-movie-285613');
      const item: ShareThreadItem = {
        ...base,
        direction,
        opinion: null,
        target: {
          type: 'movie',
          id: watchedId!,
          slug: 'watched-movie',
          title: 'Watched movie',
          year: 2024,
        },
      };

      renderComponent(ThreadItemCard, { props: { item, friend } });

      expect(await screen.findByLabelText('Watched')).toBeInTheDocument();
    },
  );

  it('should show nothing when the sharer did nothing with the title', async () => {
    const item = itemWithKey('sent-show-1388');

    renderComponent(ThreadItemCard, { props: { item, friend } });

    await waitFor(() => {
      expect(screen.getByText('Not opened yet')).toBeInTheDocument();
    });
    expect(screen.queryByLabelText('Watched')).toBeNull();
    expect(screen.queryByLabelText('Watchlisted')).toBeNull();
    expect(screen.queryByLabelText(/^Rated /)).toBeNull();
  });

  it('should show nothing for a share without an opinion', async () => {
    const item = { ...itemWithKey('sent-show-1388'), opinion: null };

    renderComponent(ThreadItemCard, { props: { item, friend } });

    await waitFor(() => {
      expect(screen.getByText('Not opened yet')).toBeInTheDocument();
    });
    expect(screen.queryByLabelText('Watched')).toBeNull();
  });

  it('should show that the sharer has an unwatched title on their watchlist', async () => {
    const item = itemWithKey('sent-movie-205098');

    renderComponent(ThreadItemCard, { props: { item, friend } });

    await waitFor(() => {
      expect(screen.getByLabelText('Watchlisted')).toBeInTheDocument();
    });
    expect(screen.queryByLabelText('Watched')).toBeNull();
  });

  it('should leave out the watchlist once the sharer watched it', async () => {
    const base = itemWithKey('received-movie-285613');
    const item = {
      ...base,
      opinion: base.opinion && { ...base.opinion, watchlisted: true },
    };

    renderComponent(ThreadItemCard, { props: { item, friend } });

    await waitFor(() => {
      expect(screen.getByLabelText('Rated 4')).toBeInTheDocument();
    });
    expect(screen.queryByLabelText('Watchlisted')).toBeNull();
  });

  it('should show a plain note as it is', async () => {
    const item = itemWithKey('sent-movie-205098');

    renderComponent(ThreadItemCard, { props: { item, friend } });

    const note = await screen.findByText('Adding this to my weekend plans.');

    expect(note.parentElement?.classList).not.toContain(SPOILER_CLASS_NAME);
  });

  it('should hide a spoiler note until it is tapped', async () => {
    const item = itemWithKey('received-season-154997-2');

    renderComponent(ThreadItemCard, { props: { item, friend } });

    const note = await screen.findByText(
      'The finale is wild, no spoilers here.',
    );

    expect(note.parentElement?.classList).toContain(SPOILER_CLASS_NAME);

    await userEvent.click(note);

    expect(note.parentElement?.classList).not.toContain(SPOILER_CLASS_NAME);
  });
});
