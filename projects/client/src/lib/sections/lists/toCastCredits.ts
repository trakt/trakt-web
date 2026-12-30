import type { CastMember } from '$lib/requests/models/MediaCrew.ts';
import type { PersonCredit } from '$lib/sections/lists/models/PersonCredit.ts';

export function toCastCredits(cast: CastMember[]): PersonCredit[] {
  return cast.map((member) => ({
    key: member.key,
    name: member.name,
    subtitle: member.characterName,
    headshotUrl: member.headshot.url.thumb,
    position: 'acting',
    episodeCount: member.episodeCount,
  }));
}
