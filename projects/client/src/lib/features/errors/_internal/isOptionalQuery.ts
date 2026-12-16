import { queryId } from '$lib/features/query/_internal/queryId.ts';

// Queries behind small extras. When one fails the extra stays away, the page
// around it keeps working.
const optionalQueryKeys: ReadonlySet<string> = new Set([queryId('userMatch')]);

export function isOptionalQuery(key: string | Nil): boolean {
  return key != null && optionalQueryKeys.has(key);
}
