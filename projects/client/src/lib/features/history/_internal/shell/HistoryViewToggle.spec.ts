import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fireEvent, screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import HistoryViewToggle from './HistoryViewToggle.svelte';

describe('component: HistoryViewToggle', () => {
  it('should show the list as the selected view', async () => {
    renderComponent(HistoryViewToggle, {
      props: { isList: true, onChange: vi.fn() },
    });

    await waitFor(() => {
      expect(screen.getByRole('radiogroup')).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: 'List' })).toHaveAttribute(
        'aria-checked',
        'true',
      );
      expect(screen.getByRole('radio', { name: 'Cards' })).toHaveAttribute(
        'aria-checked',
        'false',
      );
    });
  });

  it('should show the cards as the selected view', async () => {
    renderComponent(HistoryViewToggle, {
      props: { isList: false, onChange: vi.fn() },
    });

    await waitFor(() => {
      expect(screen.getByRole('radio', { name: 'Cards' })).toHaveAttribute(
        'aria-checked',
        'true',
      );
    });
  });

  it('should report the chosen view', async () => {
    const onChange = vi.fn();
    renderComponent(HistoryViewToggle, {
      props: { isList: true, onChange },
    });

    await fireEvent.click(await screen.findByRole('radio', { name: 'Cards' }));

    expect(onChange).toHaveBeenCalledWith(false);
  });
});
