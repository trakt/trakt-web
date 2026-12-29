import type { ShareThreadItem } from '$lib/requests/models/ShareThreadItem.ts';
import { ShareThreadMappedMock } from '$mocks/data/shares/mapped/ShareThreadMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import ThreadItemFooter from './ThreadItemFooter.svelte';

const itemWithKey = (key: string): ShareThreadItem => {
  const item = ShareThreadMappedMock.find((candidate) => candidate.key === key);
  if (!item) throw new Error(`No item ${key} in the thread mock`);

  return item;
};

const renderFooter = (item: ShareThreadItem) =>
  renderComponent(ThreadItemFooter, { props: { item, title: 'Dune' } });

describe('ThreadItemFooter', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should show a title the friend has not opened yet', async () => {
    renderFooter(itemWithKey('sent-show-1388'));

    await waitFor(() => {
      expect(screen.getByText('Not opened yet')).toBeInTheDocument();
    });
  });

  it('should show when the friend opened the title', async () => {
    renderFooter(itemWithKey('sent-movie-350291'));

    await waitFor(() => {
      expect(screen.getByText(/^Opened/)).toBeInTheDocument();
    });
  });

  it('should show only the delivery status, never the sharer opinion', async () => {
    renderFooter(itemWithKey('sent-episode-183593-3-1'));

    await waitFor(() => {
      expect(screen.getByText(/^Opened/)).toBeInTheDocument();
    });
    expect(screen.queryByLabelText('Watched')).toBeNull();
    expect(screen.queryByLabelText(/^Rated /)).toBeNull();
    expect(screen.queryByAltText('Heart eyes')).toBeNull();
  });

  it('should offer watchlist and watched for a received movie', async () => {
    renderFooter(itemWithKey('received-movie-285613'));

    await waitFor(() => {
      expect(screen.getAllByRole('button')).toHaveLength(2);
    });
  });

  it('should offer only the watchlist for a received season', async () => {
    renderFooter(itemWithKey('received-season-154997-2'));

    await waitFor(() => {
      expect(screen.getAllByRole('button')).toHaveLength(1);
    });
  });
});
