const RIPPLE_STEP_MS = 40;
const RIPPLE_MAX_STEPS = 10;

type CardPlace = {
  key: string;
  top: number;
};

/*
  A wave from the first card: each card waits one step per row above it and
  per card before it in its row, so a row ripples along and a grid ripples
  down its diagonals. Cards come in document order, which keeps the wave
  starting at the inline start in RTL too.
*/
export function toCastFlipDelays(
  cards: ReadonlyArray<CardPlace>,
): ReadonlyMap<string, number> {
  const rows = [...new Set(cards.map(({ top }) => Math.round(top)))];

  return new Map(
    cards.map((card, index) => {
      const top = Math.round(card.top);
      const row = rows.indexOf(top);
      const column =
        index - cards.findIndex((other) => Math.round(other.top) === top);

      return [
        card.key,
        Math.min(row + column, RIPPLE_MAX_STEPS) * RIPPLE_STEP_MS,
      ];
    }),
  );
}
