import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { BehaviorSubject, map } from 'rxjs';
import { toRevealedSlugs } from './toRevealedSlugs.ts';

const LOCAL_STORAGE_KEY = 'profile-match-revealed';
const MAX_REMEMBERED = 200;

/**
 * Product proposal: the taste match stays sealed on the first visit to a
 * profile and opens on its own afterwards. Flip to false to always show it.
 */
const IS_SEALED_ON_FIRST_VISIT = true;

function readRevealedSlugs(): ReadonlyArray<string> {
  try {
    return toRevealedSlugs(
      JSON.parse(safeLocalStorage.getItem(LOCAL_STORAGE_KEY) ?? '[]'),
    );
  } catch {
    return [];
  }
}

export function useTasteMatchReveal(slug: string) {
  const revealed = new BehaviorSubject(readRevealedSlugs());
  const wasRevealedBefore =
    !IS_SEALED_ON_FIRST_VISIT || revealed.value.includes(slug);

  const markRevealed = () => {
    if (revealed.value.includes(slug)) return;

    const next = [...revealed.value, slug].slice(-MAX_REMEMBERED);
    safeLocalStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
    revealed.next(next);
  };

  return {
    wasRevealedBefore,
    isRevealed: revealed.pipe(
      map(($revealed) => !IS_SEALED_ON_FIRST_VISIT || $revealed.includes(slug)),
    ),
    markRevealed,
  };
}
