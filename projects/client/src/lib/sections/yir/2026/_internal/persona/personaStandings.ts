import {
  type YirPersonaId,
  YirPersonaIdSchema,
} from '$lib/requests/models/YirPersonaId.ts';
import type { YirPersonaResult } from '$lib/requests/models/YirPersonaResult.ts';

const NECK_AND_NECK_RATIO = 0.95;
const CLOSE_BEHIND_RATIO = 0.8;

type PersonaStanding = Readonly<{
  id: YirPersonaId;
  standing: 'persona' | 'neck-and-neck' | 'close-behind' | 'further-back';
  monthsWon: number;
}>;

type PersonaStandingsParams = {
  result: Pick<YirPersonaResult, 'persona' | 'runnerUp' | 'scores' | 'monthly'>;
  limit: number;
};

function toStanding(ratio: number): PersonaStanding['standing'] {
  if (ratio >= NECK_AND_NECK_RATIO) return 'neck-and-neck';
  if (ratio >= CLOSE_BEHIND_RATIO) return 'close-behind';
  return 'further-back';
}

export function personaStandings({
  result,
  limit,
}: PersonaStandingsParams): ReadonlyArray<PersonaStanding> {
  const scoreOf = (id: YirPersonaId) => result.scores[id] ?? 0;
  const monthsWon = (id: YirPersonaId) =>
    result.monthly.filter((entry) => entry.persona === id).length;
  const personaScore = scoreOf(result.persona);

  const others = [
    ...(result.runnerUp ? [result.runnerUp] : []),
    ...YirPersonaIdSchema.options
      .filter(
        (id) =>
          id !== result.persona && id !== result.runnerUp && scoreOf(id) > 0,
      )
      .toSorted((a, b) => scoreOf(b) - scoreOf(a)),
  ].slice(0, limit - 1);

  return [
    {
      id: result.persona,
      standing: 'persona',
      monthsWon: monthsWon(result.persona),
    },
    ...others.map((id) => ({
      id,
      standing: toStanding(personaScore > 0 ? scoreOf(id) / personaScore : 0),
      monthsWon: monthsWon(id),
    })),
  ];
}
