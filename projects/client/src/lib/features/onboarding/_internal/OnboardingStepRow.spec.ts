import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import OnboardingStepRow from './OnboardingStepRow.svelte';
import { firstSteps } from './sets/firstSteps.ts';

const renderStep = (id: string) => {
  const step = firstSteps.steps.find((candidate) => candidate.id === id);
  if (!step) throw new Error(`No step ${id}`);
  const onShare = vi.fn();

  renderComponent(OnboardingStepRow, {
    props: {
      resolved: { step, status: 'todo' },
      isFocus: true,
      onGo: vi.fn(),
      onShare,
      onSkip: vi.fn(),
      onUndo: vi.fn(),
    },
  });
  return { onShare };
};

describe('OnboardingStepRow', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should share the profile from the follow step', async () => {
    const { onShare } = renderStep('follow');

    await userEvent
      .setup()
      .click(await screen.findByRole('button', { name: 'Share my profile' }));

    expect(onShare).toHaveBeenCalledOnce();
  });

  it('should keep the team as a second choice on the follow step', async () => {
    renderStep('follow');

    expect(
      await screen.findByRole('link', { name: 'Meet the team' }),
    ).toHaveAttribute('href', '/about#meet-the-team');
  });

  it('should keep linking the other steps', async () => {
    renderStep('rate');

    expect(await screen.findAllByRole('link')).toHaveLength(1);
    expect(
      screen.queryByRole('button', { name: 'Share my profile' }),
    ).toBeNull();
  });
});
