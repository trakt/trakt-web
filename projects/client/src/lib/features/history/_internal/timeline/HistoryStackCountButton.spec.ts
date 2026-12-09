import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fireEvent, screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import HistoryStackCountButton from './HistoryStackCountButton.svelte';

describe('component: HistoryStackCountButton', () => {
  it('should offer to show all episodes while the stack is closed', async () => {
    renderComponent(HistoryStackCountButton, {
      props: { count: 3, isOpen: false, toggleKey: 'k', onToggle: vi.fn() },
    });

    await waitFor(() => {
      const button = screen.getByRole('button', {
        name: 'Show all 3 episodes',
      });

      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(button).toHaveTextContent('3');
    });
  });

  it('should offer to collapse the episodes while the stack is open', async () => {
    renderComponent(HistoryStackCountButton, {
      props: { count: 3, isOpen: true, toggleKey: 'k', onToggle: vi.fn() },
    });

    await waitFor(() => {
      const button = screen.getByRole('button', {
        name: 'Collapse 3 episodes',
      });

      expect(button).toHaveAttribute('aria-expanded', 'true');
    });
  });

  it('should ask to toggle when pressed', async () => {
    const onToggle = vi.fn();
    renderComponent(HistoryStackCountButton, {
      props: { count: 2, isOpen: false, toggleKey: 'k', onToggle },
    });

    await fireEvent.click(
      await screen.findByRole('button', { name: 'Show all 2 episodes' }),
    );

    expect(onToggle).toHaveBeenCalledOnce();
  });
});
