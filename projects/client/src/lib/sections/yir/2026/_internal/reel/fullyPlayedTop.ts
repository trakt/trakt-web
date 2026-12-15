import { PINNED_SHARE } from './PINNED_SHARE.ts';

type FullyPlayedTopProps = Readonly<{
  top: number;
  height: number;
  viewport: number;
}>;

export function fullyPlayedTop({ top, height, viewport }: FullyPlayedTopProps) {
  return top + PINNED_SHARE * Math.max(1, height - viewport);
}
