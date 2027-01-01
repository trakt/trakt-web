import type { RecapCard } from './RecapCard.ts';

const MAX_SINGLE_BARS = 16;

export type RecapBar = { key: string; start: number; count: number };

const toPart = ({ kind, season }: RecapCard) =>
  kind === 'standing' ? 'standings' : `season-${season}`;

/**
 * One bar per card. A long recap gets one bar per season instead, because
 * forty bars do not fit on a phone.
 */
export function toRecapBars(cards: ReadonlyArray<RecapCard>): RecapBar[] {
  const isGrouped = cards.length > MAX_SINGLE_BARS;

  return cards.reduce<RecapBar[]>((bars, card, index) => {
    const isTitle = card.kind === 'title';
    const last = bars.at(-1);
    const key = isGrouped
      ? isTitle
        ? toPart(cards[1] ?? card)
        : toPart(card)
      : card.key;

    if (last?.key === key) {
      return [...bars.slice(0, -1), { ...last, count: last.count + 1 }];
    }

    return [...bars, { key, start: index, count: 1 }];
  }, []);
}
