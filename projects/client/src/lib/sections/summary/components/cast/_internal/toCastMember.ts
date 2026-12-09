import type { CastMember } from '$lib/requests/models/MediaCrew.ts';
import type { CreditMember } from '$lib/sections/lists/models/CreditMember.ts';

type ToCastMemberParams = {
  member: CreditMember;
  source?: CastMember;
};

/*
  The card takes both faces from the cast member it came from, the photo and
  the character portrait, so it flips between them in place like the rail's
  cards, and picks the face to show and the person page's target itself.
*/
export function toCastMember({
  member,
  source,
}: ToCastMemberParams): CastMember | null {
  const headshot = source?.headshot ?? member.headshot;
  if (!headshot) return null;

  return {
    key: member.key,
    name: member.name,
    characterName: member.description,
    episodeCount: member.episodeCount,
    headshot,
    ...(source?.portrait ? { portrait: source.portrait } : {}),
  };
}
