import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';
import type { CrewMember, MediaCrew } from '$lib/requests/models/MediaCrew.ts';
import type { PersonCredit } from '$lib/sections/lists/models/PersonCredit.ts';
import { toUniqueCrewMembers } from '$lib/sections/lists/toUniqueCrewMembers.ts';
import { toTranslatedJob } from '$lib/utils/formatting/string/toTranslatedJob.ts';

const withPosition = (members: CrewMember[], position: CrewPosition) =>
  members.map((member) => ({ ...member, position }));

const isDirector = (member: CrewMember) => member.jobs.includes('Director');

/**
 * One credit per person: creators, directors, writers, then the rest of the
 * directing department, such as assistant directors.
 * `position` is the first department a person appears in, so their page opens
 * on a department that lists this title.
 */
export function toCrewCredits({
  creators,
  directors,
  writers,
}: MediaCrew): PersonCredit[] {
  return toUniqueCrewMembers([
    ...withPosition(creators, 'created by'),
    ...withPosition(directors.filter(isDirector), 'directing'),
    ...withPosition(writers, 'writing'),
    ...withPosition(directors, 'directing'),
  ]).map((member) => ({
    key: member.key,
    name: member.name,
    subtitle: member.jobs.map((job) => toTranslatedJob(job)).join(', '),
    headshotUrl: member.headshot.url.thumb,
    position: member.position,
    episodeCount: member.episodeCount,
  }));
}
