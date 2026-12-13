import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ShareButton from './ShareButton.svelte';

const { open } = vi.hoisted(() => ({ open: vi.fn() }));

vi.mock('$app/environment', () => ({ browser: true }));
vi.mock('$app/state', () => ({
  page: { url: new URL('https://app.trakt.tv/search?q=matrix') },
}));

vi.mock('$lib/features/social-hub/useShareSheet.ts', () => ({
  useShareSheet: () => ({ open }),
}));

const props = {
  title: 'The Matrix',
  urlOverride: '/movies/the-matrix-1999',
  source: { id: 'search-menu', type: 'movie' },
};

describe('ShareButton', () => {
  beforeEach(() => open.mockClear());

  it('should open the share panel with a full link', async () => {
    renderComponent(ShareButton, { props });

    await userEvent.click(await screen.findByRole('button'));

    expect(open).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'https://app.trakt.tv/movies/the-matrix-1999',
        source: props.source,
      }),
    );
  });

  it('should run the extra click handler after opening the panel', async () => {
    const onclick = vi.fn();
    renderComponent(ShareButton, {
      props: { ...props, style: 'button', onclick },
    });

    await userEvent.click(await screen.findByRole('button'));

    expect(onclick).toHaveBeenCalledOnce();
  });
});
