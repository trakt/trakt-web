import { Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { holdWhileUnset } from './holdWhileUnset.ts';

type Slice = { toggle: string | null };

describe('util: holdWhileUnset', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const setup = (holdMs = 50) => {
    const source = new Subject<Slice>();
    const seen: Array<string | null> = [];

    holdWhileUnset({ source, isUnset: (v) => !v.toggle, holdMs }).subscribe(
      (v) => seen.push(v.toggle),
    );

    return { source, seen };
  };

  it('should keep the last set value through a reset that is set again', () => {
    const { source, seen } = setup();

    source.next({ toggle: 'discover' });
    source.next({ toggle: null });
    source.next({ toggle: 'discover' });
    vi.advanceTimersByTime(100);

    expect(seen).toEqual(['discover', 'discover', 'discover']);
  });

  it('should release the reset once the hold runs out', () => {
    const { source, seen } = setup();

    source.next({ toggle: 'discover' });
    source.next({ toggle: null });
    vi.advanceTimersByTime(100);

    expect(seen).toEqual(['discover', 'discover', null]);
  });

  it('should pass everything through without a hold', () => {
    const { source, seen } = setup(0);

    source.next({ toggle: 'discover' });
    source.next({ toggle: null });

    expect(seen).toEqual(['discover', null]);
  });

  it('should pass an unset value through when nothing was set before', () => {
    const { source, seen } = setup();

    source.next({ toggle: null });

    expect(seen).toEqual([null]);
  });
});
