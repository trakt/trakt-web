import { DpadNavigationType } from '$lib/features/navigation/models/DpadNavigationType.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import CtaItem from '../CtaItem.svelte';

describe('ReviewCtaPlaceholder', () => {
  it('should invite the user to write the first review', async () => {
    setAuthorization(true);
    const onClick = vi.fn();
    renderComponent(CtaItem, {
      props: {
        cta: {
          type: 'review',
          cover: 'https://media.trakt.tv/cover.webp',
          status: 'No Dutch reviews yet.',
          action: { onClick },
        },
        variant: 'placeholder',
      },
    });

    expect(
      await screen.findByText('No Dutch reviews yet.'),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add review' }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it.each([
    { isSignedIn: true, name: 'Add review' },
    { isSignedIn: false, name: /^Join trakt/ },
  ])(
    'should let the D-pad reach the $name button',
    async ({ isSignedIn, name }) => {
      setAuthorization(isSignedIn);
      renderComponent(CtaItem, {
        props: {
          cta: {
            type: 'review',
            cover: 'https://media.trakt.tv/cover.webp',
            status: 'No reviews yet.',
            action: { onClick: vi.fn() },
          },
          variant: 'placeholder',
        },
      });

      expect(await screen.findByRole('button', { name })).toHaveAttribute(
        'data-dpad-navigation',
        DpadNavigationType.Item,
      );
    },
  );
});
