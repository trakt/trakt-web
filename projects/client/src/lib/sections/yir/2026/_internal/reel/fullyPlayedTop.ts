import { PINNED_SHARE } from './PINNED_SHARE.ts';

type FullyPlayedTopProps = Readonly<{
  top: number;
  height: number;
  viewport: number;
  pinnedShare?: number;
}>;

export function fullyPlayedTop({
  top,
  height,
  viewport,
  pinnedShare = PINNED_SHARE,
}: FullyPlayedTopProps) {
  return top + pinnedShare * Math.max(1, height - viewport);
}
