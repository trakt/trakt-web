import type { ErrorEvent as SentryErrorEvent } from '@sentry/sveltekit';

type SerializedPlayerError = {
  detail?: {
    code?: unknown;
    plyr?: unknown;
  };
};

export function toPlayerErrorCode(event: SentryErrorEvent): number | null {
  const serialized = event.extra?.__serialized__;
  if (typeof serialized !== 'object' || serialized === null) return null;

  const { detail } = serialized as SerializedPlayerError;
  if (!detail?.plyr) return null;

  return typeof detail.code === 'number' ? detail.code : null;
}
