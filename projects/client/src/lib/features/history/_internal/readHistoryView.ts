import { parseRememberedFlags } from './parseRememberedFlags.ts';

type ReadHistoryViewParams = {
  raw: string | Nil;
  slug: string;
};

export function readHistoryView({ raw, slug }: ReadHistoryViewParams): boolean {
  return parseRememberedFlags(raw)[slug] ?? true;
}
