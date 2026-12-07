import { describe, expect, it } from 'vitest';
import { toSendToast } from './toSendToast.ts';

const friend = (id: number, name: string) => ({
  id,
  username: name.toLowerCase(),
  name: { full: name, first: name, last: '' },
});

const FRIENDS = [friend(1, 'Alex'), friend(2, 'Sam'), friend(3, 'Maya')];

describe('toSendToast', () => {
  it('should name the friends that received it', () => {
    expect(
      toSendToast({
        outcome: { status: 'sent', sent: [1, 2], rejected: 0 },
        friends: FRIENDS.slice(0, 2),
      }),
    ).toEqual({ message: 'Sent to Alex and Sam' });
  });

  it('should count the friends when there are many', () => {
    expect(
      toSendToast({
        outcome: { status: 'sent', sent: [1, 2, 3], rejected: 0 },
        friends: FRIENDS,
      }),
    ).toEqual({ message: 'Sent to 3 friends' });
  });

  it('should say how many of the friends received it when some are rejected', () => {
    expect(
      toSendToast({
        outcome: { status: 'sent', sent: [1], rejected: 1 },
        friends: FRIENDS.slice(0, 2),
      }),
    ).toEqual({
      message: "Sent to 1 of 2 friends. The rest can't receive it.",
    });
  });

  it('should calmly mention the daily limit on a 420', () => {
    const toast = toSendToast({
      outcome: { status: 'limit-reached', limit: 50 },
      friends: FRIENDS,
    });

    expect(toast.variant).toBe('error');
    expect(toast.message).toContain('50');
  });

  it('should fall back to the generic failure when the limit is unknown', () => {
    expect(
      toSendToast({
        outcome: { status: 'limit-reached', limit: 0 },
        friends: FRIENDS,
      }),
    ).toEqual({
      message: "Couldn't send. Try again.",
      variant: 'error',
    });
  });

  it.each(['failed', 'not-friends'] as const)(
    'should show the generic failure for %s',
    (status) => {
      expect(
        toSendToast({ outcome: { status }, friends: FRIENDS }).variant,
      ).toBe('error');
    },
  );
});
