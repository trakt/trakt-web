import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ShareOutsideOptions from './ShareOutsideOptions.svelte';

vi.mock('$app/environment', () => ({ browser: true }));

const props = {
  title: 'Dune',
  url: 'https://app.trakt.tv/movies/dune-2021',
  source: { id: 'summary', type: 'movie' } as const,
};

describe('ShareOutsideOptions', () => {
  const calls: string[] = [];
  const onClose = vi.fn(() => calls.push('close'));
  const share = vi.fn(() => {
    calls.push('share');
    return Promise.resolve();
  });

  beforeEach(() => {
    setAuthorization(true);
    calls.length = 0;
    vi.stubGlobal('navigator', { canShare: () => true, share });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('should open the native share before closing the sheet', async () => {
    renderComponent(ShareOutsideOptions, { props: { ...props, onClose } });

    await userEvent.click(
      await screen.findByRole('button', { name: 'Share via...' }),
    );

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledOnce();
    });
    expect(calls).toEqual(['share', 'close']);
  });

  it('should open WhatsApp with the title and link, then close the sheet', async () => {
    const open = vi.fn();
    vi.stubGlobal('open', open);
    renderComponent(ShareOutsideOptions, { props: { ...props, onClose } });

    await userEvent.click(await screen.findByText('WhatsApp'));

    expect(open).toHaveBeenCalledWith(
      'https://wa.me/?text=Dune%20https%3A%2F%2Fapp.trakt.tv%2Fmovies%2Fdune-2021%3Fshare%3DXk3mPq2Bf9aQ',
      '_blank',
      'noopener',
    );
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('should open Telegram with the title and link, then close the sheet', async () => {
    const open = vi.fn();
    vi.stubGlobal('open', open);
    renderComponent(ShareOutsideOptions, { props: { ...props, onClose } });

    await userEvent.click(await screen.findByText('Telegram'));

    expect(open).toHaveBeenCalledWith(
      'https://t.me/share/url?url=https%3A%2F%2Fapp.trakt.tv%2Fmovies%2Fdune-2021%3Fshare%3DXk3mPq2Bf9aQ&text=Dune',
      '_blank',
      'noopener',
    );
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('should still close the sheet when the native share is dismissed', async () => {
    share.mockRejectedValueOnce(
      Object.assign(new Error('dismissed'), { name: 'AbortError' }),
    );
    renderComponent(ShareOutsideOptions, { props: { ...props, onClose } });

    await userEvent.click(
      await screen.findByRole('button', { name: 'Share via...' }),
    );

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledOnce();
    });
  });
});
