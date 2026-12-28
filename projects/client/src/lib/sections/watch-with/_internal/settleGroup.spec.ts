import { Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { settleGroup } from './settleGroup.ts';
import { toGroupKey } from './toGroupKey.ts';

const group = (...ids: number[]) => ids.map((id) => ({ id }));

describe('settleGroup', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const collect = () => {
    const source = new Subject<ReturnType<typeof group>>();
    const keys: string[] = [];
    source
      .pipe(settleGroup())
      .subscribe((members) => keys.push(toGroupKey(members)));
    return { source, keys };
  };

  it('should let the first group through at once', () => {
    const { source, keys } = collect();

    source.next(group());
    source.next(group(1));

    expect(keys.at(-1)).toBe('1');
  });

  it('should rank once when several friends are added in a row', () => {
    const { source, keys } = collect();

    source.next(group(1));
    source.next(group(1, 2));
    vi.advanceTimersByTime(200);
    source.next(group(1, 2, 3));
    vi.advanceTimersByTime(1000);

    expect(keys).toEqual(['1', '1,2,3']);
  });

  it('should ignore the order the friends were picked in', () => {
    const { source, keys } = collect();

    source.next(group(2, 1));
    source.next(group(1, 2));
    vi.advanceTimersByTime(1000);

    expect(keys).toEqual(['1,2']);
  });
});
