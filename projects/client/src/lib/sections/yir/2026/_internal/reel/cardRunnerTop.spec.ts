import { describe, expect, it } from 'vitest';
import { cardRunnerTop } from './cardRunnerTop.ts';
import { flipRotation } from './flipRotation.ts';
import { sceneProgress } from './sceneProgress.ts';

const card = { top: 6000, height: 2400, viewport: 1000 };

const progressAt = (scrollTop: number) =>
  sceneProgress({
    scrollTop,
    sceneTop: card.top,
    sceneHeight: card.height,
    viewportHeight: card.viewport,
    pinnedShare: 1,
  });

describe('util: cardRunnerTop', () => {
  it('should hold on the runner up face before the card flips', () => {
    expect(flipRotation(progressAt(cardRunnerTop(card)), true)).toBe(0);
  });

  it('should hold once the card has fully entered', () => {
    expect(cardRunnerTop(card)).toBeGreaterThan(card.top);
  });
});
