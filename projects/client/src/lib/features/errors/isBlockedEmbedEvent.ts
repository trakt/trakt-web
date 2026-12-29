import type { ErrorEvent as SentryErrorEvent } from '@sentry/sveltekit';
import { toPlayerErrorCode } from './toPlayerErrorCode.ts';

const YOUTUBE_EMBED_BLOCKED_CODES: ReadonlySet<number> = new Set([101, 150]);

export function isBlockedEmbedEvent(event: SentryErrorEvent): boolean {
  const code = toPlayerErrorCode(event);

  return code !== null && YOUTUBE_EMBED_BLOCKED_CODES.has(code);
}
