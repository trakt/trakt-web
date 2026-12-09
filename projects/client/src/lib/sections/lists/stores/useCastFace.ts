import { safeJsonParse } from '$lib/utils/json/safeJsonParse.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { BehaviorSubject } from 'rxjs';
import type { CastFace } from '../models/CastFace.ts';

const STORAGE_KEY = 'cast-face';

const toCastFace = (value: unknown): CastFace =>
  value === 'actor' ? 'actor' : 'character';

/*
  Whether cast cards with a character portrait show the character or the
  actor. One choice for every cast list, kept across titles and visits.
  Cards load only the face they show until the swap is primed (its button
  hovered, focused or pressed), so the other face is ready when they turn.
*/
const face = new BehaviorSubject<CastFace>(
  toCastFace(safeJsonParse(safeLocalStorage.getItem(STORAGE_KEY), null)),
);
const isPrimed = new BehaviorSubject(false);

const prime = () => {
  if (isPrimed.value) return;
  isPrimed.next(true);
};

const toggle = () => {
  const next: CastFace = face.value === 'actor' ? 'character' : 'actor';
  safeLocalStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  prime();
  face.next(next);
};

export function useCastFace() {
  return {
    face: face.asObservable(),
    isPrimed: isPrimed.asObservable(),
    prime,
    toggle,
  };
}
