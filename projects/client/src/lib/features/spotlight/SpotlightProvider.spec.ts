import { goto } from '$app/navigation';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SpotlightProvider from './SpotlightProvider.svelte';

async function openPalette() {
  renderComponent(SpotlightProvider, {
    props: {
      children: createRawSnippet(() => ({ render: () => '<main></main>' })),
    },
  });

  const user = userEvent.setup();
  // The `/` shortcut only enables once auth resolves, so retry until it opens;
  // once open, `/` lands in the focused input and is ignored.
  const input = await waitFor(
    async () => {
      await user.keyboard('/');
      return screen.getByPlaceholderText('Where to?');
    },
    { timeout: 10_000 },
  );

  return { user, input };
}

describe('SpotlightProvider', { timeout: 20_000 }, () => {
  beforeEach(() => {
    setAuthorization(true);
    vi.mocked(goto).mockClear();
  });

  it('should open the search page for the query on Ctrl+Enter', async () => {
    const { user, input } = await openPalette();

    await user.type(input, ' dune ');
    await user.keyboard('{Control>}{Enter}{/Control}');

    expect(goto).toHaveBeenCalledWith('/search?m=media&q=dune');
  });

  it('should open the search page for the query on Cmd+Enter', async () => {
    const { user, input } = await openPalette();

    await user.type(input, 'the bear');
    await user.keyboard('{Meta>}{Enter}{/Meta}');

    expect(goto).toHaveBeenCalledWith('/search?m=media&q=the+bear');
  });

  it('should not open the search page without a query', async () => {
    const { user } = await openPalette();

    await user.keyboard('{Control>}{Enter}{/Control}');

    expect(goto).not.toHaveBeenCalled();
  });

  it('should only show the all results hint once there is a query', async () => {
    const { user, input } = await openPalette();

    expect(screen.queryByText('All results')).not.toBeInTheDocument();

    await user.type(input, 'dune');

    expect(screen.getByText('All results')).toBeInTheDocument();
  });
});
