import { describe, expect, it } from 'vitest';
import { fullyPlayedTop } from './fullyPlayedTop.ts';
import { sceneProgress } from './sceneProgress.ts';

describe('util: fullyPlayedTop', () => {
  it('should land where the beat is fully played', () => {
    const scene = { top: 1800, height: 1800, viewport: 1000 };

    expect(
      sceneProgress({
        scrollTop: fullyPlayedTop(scene),
        sceneTop: scene.top,
        sceneHeight: scene.height,
        viewportHeight: scene.viewport,
      }),
    ).toBe(1);
  });

  it('should land inside the beat before it scrolls away', () => {
    const scene = { top: 1800, height: 1800, viewport: 1000 };

    expect(fullyPlayedTop(scene)).toBeLessThan(
      scene.top + scene.height - scene.viewport,
    );
  });
});
