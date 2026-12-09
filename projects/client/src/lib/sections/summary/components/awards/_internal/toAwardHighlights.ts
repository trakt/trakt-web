import type { AwardGroup } from './models/AwardGroup.ts';
import type { AwardNomination } from './models/AwardNomination.ts';

const COLUMN_LIMIT = 3;
const WIN_LIMIT = 3;

type AwardHighlightColumn = {
  group: AwardGroup;
  wins: ReadonlyArray<AwardNomination>;
  moreWins: number;
};

type AwardHighlights = {
  totalWins: number;
  topWins: ReadonlyArray<AwardNomination>;
  columns: ReadonlyArray<AwardHighlightColumn>;
};

function toWins(group: AwardGroup) {
  return group.nominationList.filter((nomination) => nomination.won === true);
}

/**
 * What the compact awards section shows: every win counted once per category,
 * the first few wins overall for the phone list, and one column of top wins per
 * winning ceremony for the tablet grid.
 */
export function toAwardHighlights(
  groups: ReadonlyArray<AwardGroup>,
): AwardHighlights {
  const winningGroups = groups.filter((group) => group.wins > 0);

  return {
    totalWins: winningGroups.reduce((total, group) => total + group.wins, 0),
    topWins: winningGroups.flatMap(toWins).slice(0, WIN_LIMIT),
    columns: winningGroups.slice(0, COLUMN_LIMIT).map((group) => ({
      group,
      wins: toWins(group).slice(0, WIN_LIMIT),
      moreWins: Math.max(group.wins - WIN_LIMIT, 0),
    })),
  };
}
