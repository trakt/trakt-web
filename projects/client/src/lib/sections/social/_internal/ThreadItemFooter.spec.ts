import { SPOILER_CLASS_NAME } from '$lib/features/spoilers/constants.ts';
import type { ShareThreadItem } from '$lib/requests/models/ShareThreadItem.ts';
import { ShareFriendsMappedMock } from '$mocks/data/shares/mapped/ShareFriendsMappedMock.ts';
import { ShareThreadMappedMock } from '$mocks/data/shares/mapped/ShareThreadMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import ThreadItemFooter from './ThreadItemFooter.svelte';

const friend = ShareFriendsMappedMock[0]!.user;

const itemWithKey = (key: string): ShareThreadItem => {
  const item = ShareThreadMappedMock.find((candidate) => candidate.key === key);
  if (!item) throw new Error(`No item ${key} in the thread mock`);

  return item;
};

const renderFooter = (item: ShareThreadItem) =>
  renderComponent(ThreadItemFooter, { props: { item, friend } });

describe('ThreadItemFooter', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should show nothing extra when the friend did nothing', async () => {
    renderFooter(itemWithKey('sent-show-1388'));

    await waitFor(() => {
      expect(screen.getByText('Not opened yet')).toBeInTheDocument();
    });
    expect(screen.queryByText('Watched')).toBeNull();
    expect(screen.queryByLabelText(/^Rated /)).toBeNull();
  });

  it('should show nothing extra for a share without a response', async () => {
    renderFooter({ ...itemWithKey('sent-show-1388'), response: null });

    await waitFor(() => {
      expect(screen.getByText('Not opened yet')).toBeInTheDocument();
    });
    expect(screen.queryByText('Watched')).toBeNull();
  });

  it('should show only that the friend watched it', async () => {
    renderFooter(itemWithKey('sent-movie-350291'));

    await waitFor(() => {
      expect(screen.getByText('Watched')).toBeInTheDocument();
    });
    expect(screen.queryByLabelText(/^Rated /)).toBeNull();
    expect(screen.queryByAltText('Heart eyes')).toBeNull();
  });

  it('should show the watched state, rating and reaction of the friend', async () => {
    renderFooter(itemWithKey('sent-episode-183593-3-1'));

    await waitFor(() => {
      expect(screen.getByText('Watched')).toBeInTheDocument();
    });
    expect(screen.getByLabelText('Rated 4.5')).toBeInTheDocument();
    expect(screen.getAllByAltText('Heart eyes').length).toBeGreaterThan(0);
  });

  it('should show a plain note as it is', async () => {
    renderFooter(itemWithKey('sent-movie-205098'));

    const note = await screen.findByText('Adding this to my weekend plans.');

    expect(note.parentElement?.classList).not.toContain(SPOILER_CLASS_NAME);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('should hide a spoiler note until it is tapped', async () => {
    renderFooter(itemWithKey('sent-movie-16662'));

    const note = await screen.findByText('The ending changes everything.');

    expect(note.parentElement?.classList).toContain(SPOILER_CLASS_NAME);

    await userEvent.click(note);

    expect(note.parentElement?.classList).not.toContain(SPOILER_CLASS_NAME);
  });
});
