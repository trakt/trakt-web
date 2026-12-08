import type { ShareThreadItem } from '$lib/requests/models/ShareThreadItem.ts';
import { ShareFriendsMappedMock } from '$mocks/data/shares/mapped/ShareFriendsMappedMock.ts';
import { ShareThreadMappedMock } from '$mocks/data/shares/mapped/ShareThreadMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import ThreadItemCard from './ThreadItemCard.svelte';

const friend = ShareFriendsMappedMock[0]!.user;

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
      expect(screen.getByText(/ · Nov 20/)).toBeInTheDocument();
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
    expect(screen.queryByText(/ · /)).toBeNull();
  });
});
