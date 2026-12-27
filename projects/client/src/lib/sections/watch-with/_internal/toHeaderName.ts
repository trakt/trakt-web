import * as m from '$lib/features/i18n/messages.ts';

export function toHeaderName(names: ReadonlyArray<string>): string {
  const [first = '', second = ''] = names;

  if (names.length === 1) return m.header_watch_with_one({ name: first });
  if (names.length === 2) {
    return m.header_watch_with_two({ first, second });
  }

  return m.header_watch_with_count({ count: names.length });
}
