import { toCharacterPosition } from '$lib/utils/media/toCharacterPosition.ts';
import type { CreditedEpisode } from '$lib/requests/models/CreditedEpisode.ts';
import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';

type FilterCreditedEpisodesParams = {
  episodes: CreditedEpisode[];
  position?: CrewPosition;
};

function toPositionCredit(
  credit: CreditedEpisode,
  position: CrewPosition,
): CreditedEpisode {
  const jobs = credit.jobs[position];

  return {
    ...credit,
    characters: credit.characters.filter(
      (character) => toCharacterPosition(character) === position,
    ),
    jobs: jobs ? { [position]: jobs } : {},
  };
}

function hasRole({ characters, jobs }: CreditedEpisode): boolean {
  return characters.length > 0 || Object.keys(jobs).length > 0;
}

export function filterCreditedEpisodes({
  episodes,
  position,
}: FilterCreditedEpisodesParams): CreditedEpisode[] {
  if (!position) return episodes;

  const matching = episodes
    .map((credit) => toPositionCredit(credit, position))
    .filter(hasRole);

  return matching.length > 0 ? matching : episodes;
}
