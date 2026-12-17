import type { YirPersonaId } from '$lib/requests/models/YirPersonaId.ts';
import type { YirPersonaResult } from '$lib/requests/models/YirPersonaResult.ts';

type MonthsWonByPersonaProps = Readonly<{
  monthly: YirPersonaResult['monthly'];
  through: number;
}>;

type MonthsWon = Readonly<{
  persona: YirPersonaId;
  months: ReadonlyArray<number>;
  played: ReadonlyArray<number>;
}>;

const wonBy = (monthly: YirPersonaResult['monthly'], persona: YirPersonaId) =>
  monthly
    .filter((entry) => entry.persona === persona)
    .map((entry) => entry.month);

export function monthsWonByPersona({
  monthly,
  through,
}: MonthsWonByPersonaProps): ReadonlyArray<MonthsWon> {
  const personas = [...new Set(monthly.map((entry) => entry.persona))];
  const played = monthly.slice(0, through + 1);

  return personas
    .toSorted((a, b) => wonBy(monthly, b).length - wonBy(monthly, a).length)
    .map((persona) => ({
      persona,
      months: wonBy(monthly, persona),
      played: wonBy(played, persona),
    }));
}
