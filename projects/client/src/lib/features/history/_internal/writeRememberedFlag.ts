import { parseRememberedFlags } from './parseRememberedFlags.ts';

type WriteRememberedFlagParams = {
  raw: string | Nil;
  slug: string;
  value: boolean;
};

export function writeRememberedFlag({
  raw,
  slug,
  value,
}: WriteRememberedFlagParams): string {
  return JSON.stringify({ ...parseRememberedFlags(raw), [slug]: value });
}
