import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { writable } from '$lib/utils/store/WritableSubject.ts';
import { combineLatest, distinctUntilChanged, map, take } from 'rxjs';
import { writeRememberedFlag } from './writeRememberedFlag.ts';

type UseRememberedFlagParams = {
  storageKey: string;
  read: (params: { raw: string | Nil; slug: string }) => boolean;
  onChange?: (value: boolean) => void;
};

export function useRememberedFlag({
  storageKey,
  read,
  onChange,
}: UseRememberedFlagParams) {
  const { user } = useUser();
  const stored = writable(safeLocalStorage.getItem(storageKey));

  const value = combineLatest([user, stored]).pipe(
    map(([{ slug }, raw]) => read({ raw, slug })),
    distinctUntilChanged(),
  );

  function set(next: boolean) {
    user.pipe(take(1)).subscribe(({ slug }) => {
      const raw = writeRememberedFlag({
        raw: stored.getValue(),
        slug,
        value: next,
      });
      safeLocalStorage.setItem(storageKey, raw);
      stored.set(raw);
      onChange?.(next);
    });
  }

  function toggle() {
    value.pipe(take(1)).subscribe((current) => set(!current));
  }

  return { value, set, toggle };
}
