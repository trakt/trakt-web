import { toCastFlipDelays } from './_internal/toCastFlipDelays.ts';

const isOnScreen = ({ top, right, bottom, left }: DOMRect) =>
  right > 0 &&
  left < window.innerWidth &&
  bottom > 0 &&
  top < window.innerHeight;

/*
  The flip delays for the cast cards under root: those on screen turn one
  after another from the first, those off screen turn at once. Every card is
  measured before any of them changes, so the swap costs one layout.
*/
export function stageCastRipple(
  root: ParentNode | Nil,
): ReadonlyMap<string, number> {
  const cards = Array.from(
    root?.querySelectorAll<HTMLElement>('[data-cast-key]') ?? [],
  );

  return toCastFlipDelays(
    cards
      .map((card) => ({
        key: card.dataset.castKey ?? '',
        rect: card.getBoundingClientRect(),
      }))
      .filter(({ rect }) => isOnScreen(rect))
      .map(({ key, rect }) => ({ key, top: rect.top })),
  );
}
