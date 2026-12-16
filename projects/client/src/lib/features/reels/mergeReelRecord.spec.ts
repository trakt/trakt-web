import { describe, expect, it } from 'vitest';
import { mergeReelRecord } from './mergeReelRecord.ts';

describe('mergeReelRecord', () => {
  it('should keep the earliest moment the reel was seen', () => {
    expect(mergeReelRecord({ seenAt: 200 }, { seenAt: 100 })).to.deep.equal({
      seenAt: 100,
    });
  });

  it('should keep a moment only one device has seen', () => {
    expect(mergeReelRecord({}, { seenAt: 300 })).to.deep.equal({
      seenAt: 300,
    });
  });
});
