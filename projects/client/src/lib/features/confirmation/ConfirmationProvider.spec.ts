import SetCoverImageAction from '$lib/sections/media-actions/cover-image/SetCoverImageAction.svelte';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

async function openConfirmation() {
  renderComponent(SetCoverImageAction, {
    props: {
      style: 'dropdown-item',
      type: 'movie',
      id: 1000,
      title: 'Heretic',
      coverUrl: 'https://media.trakt.tv/images/movies/000/001/000/artwork.jpg',
    },
  });

  await userEvent.click(
    await screen.findByRole('button', { name: /set as cover image/i }),
  );

  return screen.findByRole('dialog');
}

describe('ConfirmationProvider', () => {
  beforeEach(() => {
    setAuthorization(true);
    document.body.style.pointerEvents = '';
  });

  it('should ignore a second cancel while the dialog is closing', async () => {
    const errors: unknown[] = [];
    const collect = (event: ErrorEvent) => errors.push(event.error);
    window.addEventListener('error', collect);

    const dialog = await openConfirmation();
    const cancel = within(dialog).getByRole('button', { name: /cancel/i });

    cancel.click();
    cancel.click();

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    window.removeEventListener('error', collect);
    expect(errors).toEqual([]);
  });
});
