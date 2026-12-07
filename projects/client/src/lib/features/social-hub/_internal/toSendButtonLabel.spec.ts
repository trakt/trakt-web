import { describe, expect, it } from 'vitest';
import { toSendButtonLabel } from './toSendButtonLabel.ts';

const friend = (name: string) => ({
  username: name.toLowerCase(),
  name: { full: name, first: name, last: '' },
});

describe('toSendButtonLabel', () => {
  it('should ask to pick friends when none is picked', () => {
    expect(toSendButtonLabel([])).toBe('Pick friends to send to');
  });

  it('should name up to two friends', () => {
    expect(toSendButtonLabel([friend('Alex'), friend('Sam')])).toBe(
      'Send to Alex and Sam',
    );
  });

  it('should count more than two friends', () => {
    expect(
      toSendButtonLabel([friend('Alex'), friend('Sam'), friend('Maya')]),
    ).toBe('Send to 3 friends');
  });
});
