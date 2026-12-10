import { FILTER_KEYS } from '../filterKeys.ts';

export function hasFilter(
  params: URLSearchParams | Array<[string, string]>,
): boolean {
  const arr =
    params instanceof URLSearchParams ? Array.from(params.entries()) : params;

  return arr.some(([key]) => (FILTER_KEYS as readonly string[]).includes(key));
}
