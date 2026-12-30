import type { ExtendedMediaType } from '$lib/requests/models/ExtendedMediaType.ts';
import type {
  CastMember,
  CrewMember,
  MediaCrew,
} from '$lib/requests/models/MediaCrew.ts';
import type { CreditMember } from '$lib/sections/lists/models/CreditMember.ts';
import { toUniqueCrewMembers } from '$lib/sections/lists/toUniqueCrewMembers.ts';
import { toTranslatedJob } from '$lib/utils/formatting/string/toTranslatedJob.ts';

type ToCreditMembersProps = {
  crew: MediaCrew;
  type: ExtendedMediaType;
};

type CreditMembers = {
  cast: CreditMember[];
  crew: CreditMember[];
};

const toCastDescriptionItems = (castMember: CastMember) =>
  (castMember.characters ?? [castMember.characterName])
    .filter(Boolean)
    .map((character) => character.trim())
    .filter(Boolean);

const toCrewCreditMember = (crewMember: CrewMember): CreditMember => ({
  description: crewMember.jobs.map((job) => toTranslatedJob(job)).join(', '),
  episodeCount: crewMember.episodeCount,
  key: crewMember.key,
  name: crewMember.name,
});

export function toCreditMembers({
  crew,
  type,
}: ToCreditMembersProps): CreditMembers {
  const castPositions =
    type === 'movie'
      ? { movies: 'acting' as const }
      : { shows: 'acting' as const };

  const toCastCreditMember = (castMember: CastMember): CreditMember => {
    const descriptionItems = toCastDescriptionItems(castMember);

    return {
      description: descriptionItems.join(', '),
      descriptionItems,
      episodeCount: castMember.episodeCount,
      headshot: castMember.headshot,
      key: castMember.key,
      name: castMember.name,
      positions: castPositions,
    };
  };

  return {
    cast: crew.cast.map(toCastCreditMember),
    crew: toUniqueCrewMembers([
      ...crew.creators,
      ...crew.directors,
      ...crew.writers,
    ]).map(toCrewCreditMember),
  };
}
