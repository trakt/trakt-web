import { describe, expect, it } from 'vitest';
import { toWheels } from './toWheels.ts';

describe('util: toWheels', () => {
  it('should give every character its own wheel', () => {
    expect(toWheels('999', '1,000')).toEqual([
      { from: '', to: '1', isDigit: true },
      { from: '', to: ',', isDigit: false },
      { from: '9', to: '0', isDigit: true },
      { from: '9', to: '0', isDigit: true },
      { from: '9', to: '0', isDigit: true },
    ]);
  });

  it('should keep the wheels aligned when the length stays the same', () => {
    expect(toWheels('1,999', '2,000').at(0)).toEqual({
      from: '1',
      to: '2',
      isDigit: true,
    });
  });
});
