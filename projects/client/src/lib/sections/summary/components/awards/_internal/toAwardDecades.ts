import type { AwardDecade } from './models/AwardDecade.ts';
import type { AwardNomination } from './models/AwardNomination.ts';

function toDecade(year: number) {
  return Math.floor(year / 10) * 10;
}

export function toAwardDecades(
  nominations: ReadonlyArray<AwardNomination>,
): AwardDecade[] {
  const sorted = [...nominations].sort((a, b) => b.year - a.year);
  const decades = [...new Set(sorted.map((entry) => toDecade(entry.year)))];

  return decades.map((decade) => {
    const items = sorted.filter((entry) => toDecade(entry.year) === decade);
    return {
      key: `decade-${decade}`,
      decade,
      entries: items,
      wins: items.filter((entry) => entry.won === true).length,
    };
  });
}
