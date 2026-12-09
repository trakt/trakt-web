import { parseRememberedFlags } from './parseRememberedFlags.ts';

type ReadHistoryGroupingParams = {
  raw: string | Nil;
  slug: string;
};

export function readHistoryGrouping({
  raw,
  slug,
}: ReadHistoryGroupingParams): boolean {
  return parseRememberedFlags(raw)[slug] ?? true;
}
