import { describe, expect, it } from 'vitest';
import { toPluralMessage } from './toPluralMessage.ts';

const one = ({ count }: { count: number }) => `${count} show`;
const other = ({ count }: { count: number }) => `${count} shows`;

describe('util: toPluralMessage', () => {
  it('should pick the singular message for one', () => {
    expect(toPluralMessage(1, one, other)).toBe('1 show');
  });

  it('should pick the plural message for zero and several', () => {
    expect(toPluralMessage(0, one, other)).toBe('0 shows');
    expect(toPluralMessage(3, one, other)).toBe('3 shows');
  });

  it('should accept messages that take no params', () => {
    expect(
      toPluralMessage(
        1,
        () => 'show',
        () => 'shows',
      ),
    ).toBe('show');
  });
});
