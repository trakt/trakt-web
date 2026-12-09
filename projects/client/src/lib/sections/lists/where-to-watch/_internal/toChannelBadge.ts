import type { ChannelBadge } from './models/ChannelBadge.ts';

const BADGE_PATTERNS: ReadonlyArray<readonly [RegExp, ChannelBadge]> = [
  [/amazon-channel/, 'prime-video'],
  [/apple-tv/, 'apple-tv'],
  [/roku/, 'roku'],
  [/free/, 'free'],
  [/ads/, 'ads'],
];

export function toChannelBadge(channelUrl: string | Nil): ChannelBadge | null {
  if (!channelUrl) return null;

  const match = BADGE_PATTERNS.find(([pattern]) => pattern.test(channelUrl));
  return match?.[1] ?? null;
}
