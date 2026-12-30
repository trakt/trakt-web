import type { CrewMember } from '$lib/requests/models/MediaCrew.ts';

const mergeCrewMembers = <T extends CrewMember>(
  currentMember: T,
  nextMember: T,
): T => {
  const episodeCounts = [
    currentMember.episodeCount,
    nextMember.episodeCount,
  ].filter((count): count is number => count != null);
  const episodeCount =
    episodeCounts.length > 0 ? Math.max(...episodeCounts) : undefined;

  return {
    ...currentMember,
    ...(episodeCount != null ? { episodeCount } : {}),
    jobs: [...new Set([...currentMember.jobs, ...nextMember.jobs])],
  };
};

export function toUniqueCrewMembers<T extends CrewMember>(members: T[]): T[] {
  const membersByKey = members.reduce((map, member) => {
    const currentMember = map.get(member.key);
    return map.set(
      member.key,
      currentMember ? mergeCrewMembers(currentMember, member) : member,
    );
  }, new Map<string, T>());

  return [...membersByKey.values()];
}
