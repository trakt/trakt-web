import { describe, expect, it } from 'vitest';
import { Experiment } from '../models/Experiment.ts';
import { toExperimentVariant } from './toExperimentVariant.ts';

const BLOCK_SIZE = 50_000;

describe('util: toExperimentVariant', () => {
  it('should keep a user in the same variant', () => {
    const variant = () =>
      toExperimentVariant({ experiment: Experiment.ShareIcon, userId: 42 });

    expect(variant()).toBe(variant());
  });

  it.each([1, 3_000_000, 9_000_000])(
    'should split a block of users starting at id %i roughly in half',
    (firstId) => {
      const testCount = Array.from({ length: BLOCK_SIZE }, (_, offset) =>
        toExperimentVariant({
          experiment: Experiment.ShareIcon,
          userId: firstId + offset,
        }),
      ).filter((variant) => variant === 'test').length;

      expect(testCount / BLOCK_SIZE).toBeGreaterThan(0.49);
      expect(testCount / BLOCK_SIZE).toBeLessThan(0.51);
    },
  );
});
