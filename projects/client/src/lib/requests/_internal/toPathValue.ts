import { hasDotSegment } from './hasDotSegment.ts';

const RESERVED_CHARACTERS = /[/\\?#%]/g;

export function toPathValue(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  if (hasDotSegment(value)) throw new TypeError('Invalid path value');

  return value.replace(RESERVED_CHARACTERS, encodeURIComponent);
}
