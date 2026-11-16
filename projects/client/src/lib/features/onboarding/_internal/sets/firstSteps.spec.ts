import { time } from '$lib/utils/timing/time.ts';
import { describe, expect, it } from 'vitest';
import { firstSteps } from './firstSteps.ts';

function retires({
  counts,
  byAction = [],
  idleDays,
}: {
  counts: Readonly<Record<string, number>>;
  byAction?: ReadonlyArray<string>;
  idleDays?: number;
}) {
  return firstSteps.retireWhen({
    count: (stepId) => counts[stepId] ?? 0,
    isDoneByAction: (stepId) => byAction.includes(stepId),
    lastActivityAt: idleDays == null ? null : 0,
    now: time.days(idleDays ?? 0),
  });
}

describe('set: firstSteps', () => {
  it('should surface for a fresh account', () => {
    expect(retires({ counts: {} })).toBe(false);
  });

  it('should retire once history arrives from an import', () => {
    expect(retires({ counts: { watched: 480 } })).toBe(true);
  });

  it('should keep going when the history was built in the app', () => {
    expect(retires({ counts: { watched: 480 }, byAction: ['watched'] })).toBe(
      false,
    );
  });

  it('should retire once ratings arrive from an import', () => {
    expect(retires({ counts: { rate: 120 } })).toBe(true);
  });

  it('should retire once a watchlist arrives from an import', () => {
    expect(retires({ counts: { watchlist: 120 } })).toBe(true);
  });

  it('should keep going when 20 watchlist items were added in the app', () => {
    expect(
      retires({ counts: { watchlist: 20 }, byAction: ['watchlist'] }),
    ).toBe(false);
  });

  it('should ignore follows when deciding to retire', () => {
    expect(retires({ counts: { follow: 200 } })).toBe(false);
  });

  it('should keep going within 60 days of the last progress', () => {
    expect(retires({ counts: {}, idleDays: 59 })).toBe(false);
  });

  it('should retire after 60 days without progress', () => {
    expect(retires({ counts: {}, idleDays: 60 })).toBe(true);
  });

  it('should have five steps', () => {
    expect(firstSteps.steps).toHaveLength(5);
  });
});
