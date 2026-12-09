import { describe, expect, it } from 'vitest';
import { toStatDuration } from './toStatDuration.ts';

describe('util: toStatDuration', () => {
  it('should show hours and minutes for a month under a day', () => {
    expect(toStatDuration({ minutes: 850, span: 'month' })).to.equal('14h 10m');
  });

  it('should drop the minutes once a month passes a day', () => {
    expect(toStatDuration({ minutes: 3070, span: 'month' })).to.equal('2d 3h');
  });

  it('should count a lifetime in days', () => {
    expect(toStatDuration({ minutes: 298_440, span: 'lifetime' })).to.equal(
      '207d',
    );
  });

  it('should fall back to a plain zero', () => {
    expect(toStatDuration({ minutes: 0, span: 'month' })).to.equal('0');
  });
});
