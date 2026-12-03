import { safeJsonParse } from '$lib/utils/json/safeJsonParse.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { BehaviorSubject, distinctUntilChanged, map } from 'rxjs';

const HIDDEN_SECTION_PREFIX = 'hidden_section';

function storageKey(id: string) {
  return `${HIDDEN_SECTION_PREFIX}_${id}`;
}

function readStoredHidden(id: string) {
  return (
    safeJsonParse<boolean>(safeLocalStorage.getItem(storageKey(id)), false) ===
    true
  );
}

function writeStoredHidden(id: string, isHidden: boolean) {
  if (isHidden) {
    safeLocalStorage.setItem(storageKey(id), 'true');
    return;
  }

  safeLocalStorage.removeItem(storageKey(id));
}

export function createHiddenSectionsStore() {
  const applied = new BehaviorSubject<Readonly<Record<string, boolean>>>({});

  const read = (id: string) => applied.value[id] ?? readStoredHidden(id);

  return {
    read,
    isHidden: (id: string) =>
      applied.pipe(
        map(() => read(id)),
        distinctUntilChanged(),
      ),
    apply: (changes: Readonly<Record<string, boolean>>) => {
      Object.entries(changes).forEach(([id, isHidden]) =>
        writeStoredHidden(id, isHidden),
      );
      applied.next({ ...applied.value, ...changes });
    },
  };
}
