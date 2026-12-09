import { describe, expect, it } from 'vitest';
import { toAirsInLabel } from './toAirsInLabel.ts';

const now = new Date('2026-10-29T12:00:00');

describe('util: toAirsInLabel', () => {
  it('should say nothing once the episode has aired', () => {
    expect(
      toAirsInLabel({ now, airDate: new Date('2026-10-29T11:00:00') }),
    ).to.equal(undefined);
  });

  it('should say today for an episode airing later today', () => {
    expect(
      toAirsInLabel({ now, airDate: new Date('2026-10-29T21:00:00') }),
    ).to.equal('Airs today');
  });

  it('should say tomorrow for the next calendar day', () => {
    expect(
      toAirsInLabel({ now, airDate: new Date('2026-10-30T03:00:00') }),
    ).to.equal('Airs tomorrow');
  });

  it('should count the days further out', () => {
    expect(
      toAirsInLabel({ now, airDate: new Date('2026-11-03T03:00:00') }),
    ).to.equal('Airs in 5 days');
  });
});
