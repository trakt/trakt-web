import { parseRememberedFlags } from './parseRememberedFlags.ts';

const DEFAULT_OPEN_MIN_WIDTH = 1280;

type ReadHistoryDrawerOpenParams = {
  raw: string | Nil;
  slug: string;
  viewportWidth: number;
};

export function readHistoryDrawerOpen({
  raw,
  slug,
  viewportWidth,
}: ReadHistoryDrawerOpenParams): boolean {
  const remembered = parseRememberedFlags(raw)[slug];
  if (remembered !== undefined) return remembered;

  return viewportWidth >= DEFAULT_OPEN_MIN_WIDTH;
}
