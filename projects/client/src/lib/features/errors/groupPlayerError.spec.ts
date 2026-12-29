import type { ErrorEvent as SentryErrorEvent } from '@sentry/sveltekit';
import { describe, expect, it } from 'vitest';
import { groupPlayerError } from './groupPlayerError.ts';

type PlayerErrorProps = {
  detail: Record<string, unknown>;
  page?: string;
};

function playerError({
  detail,
  page = '/movies/ebenezer-2026',
}: PlayerErrorProps): SentryErrorEvent {
  return {
    type: undefined,
    exception: {
      values: [
        {
          type: 'CustomEvent',
          value: 'Event `CustomEvent` (type=error) captured as exception',
          stacktrace: { frames: [{ filename: page }] },
        },
      ],
    },
    extra: { __serialized__: { detail, type: 'error' } },
  };
}

describe('util: groupPlayerError', () => {
  it('should group the same code across pages', () => {
    const detail = { code: 152, plyr: '[Object]' };

    const movie = groupPlayerError(playerError({ detail }));
    const show = groupPlayerError(
      playerError({ detail, page: '/shows/the-dark-wizard' }),
    );

    expect(movie.fingerprint).toEqual(['player-error', '152']);
    expect(show.fingerprint).toEqual(movie.fingerprint);
  });

  it('should keep different codes apart', () => {
    const event = groupPlayerError(
      playerError({ detail: { code: 5, plyr: '[Object]' } }),
    );

    expect(event.fingerprint).toEqual(['player-error', '5']);
  });

  it('should name the error after its code and keep the rest', () => {
    const original = playerError({ detail: { code: 152, plyr: '[Object]' } });
    const event = groupPlayerError(original);

    expect(event.exception?.values).toEqual([
      {
        type: 'TrailerPlayerError',
        value: 'YouTube error 152',
        stacktrace: { frames: [{ filename: '/movies/ebenezer-2026' }] },
      },
    ]);
    expect(event.extra).toEqual(original.extra);
  });

  it('should leave events from outside the player alone', () => {
    const otherSource = playerError({ detail: { code: 152 } });
    const typeError: SentryErrorEvent = {
      type: undefined,
      exception: { values: [{ type: 'TypeError', value: 'code 152' }] },
    };

    expect(groupPlayerError(otherSource)).toBe(otherSource);
    expect(groupPlayerError(typeError)).toBe(typeError);
  });
});
