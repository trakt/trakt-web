import { describe, expect, it } from 'vitest';
import { toSendLabel } from './toSendLabel.ts';

describe('toSendLabel', () => {
  it('should name the only friend', () => {
    expect(toSendLabel({ names: ['Leo'], groupSize: 1 })).toBe('Send to Leo');
  });

  it('should say all when every picked friend can receive it', () => {
    expect(toSendLabel({ names: ['Leo', 'Priya'], groupSize: 2 })).toBe(
      'Send to all',
    );
  });

  it('should name who receives it when somebody is left out', () => {
    expect(toSendLabel({ names: ['Leo', 'Priya'], groupSize: 3 })).toBe(
      'Send to Leo and Priya',
    );
  });
});
