import type { ErrorEvent as SentryErrorEvent } from '@sentry/sveltekit';
import { toPlayerErrorCode } from './toPlayerErrorCode.ts';

export function groupPlayerError(event: SentryErrorEvent): SentryErrorEvent {
  const code = toPlayerErrorCode(event);
  if (code === null) return event;

  return {
    ...event,
    fingerprint: ['player-error', `${code}`],
    exception: {
      ...event.exception,
      values: event.exception?.values?.map((exception) => ({
        ...exception,
        type: 'TrailerPlayerError',
        value: `YouTube error ${code}`,
      })),
    },
  };
}
