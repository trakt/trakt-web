import { useQueryClient } from '$lib/features/query/_internal/queryClientContext.ts';
import { yirDetailQuery } from '$lib/requests/queries/users/yirDetailQuery.ts';
import { userProfileQuery } from '$lib/requests/queries/users/userProfileQuery.ts';
import type { QueryClient } from '@tanstack/query-core';
import { from, map, type Observable } from 'rxjs';
import { fetchYirQuery } from './fetchYirQuery.ts';
import type { YirCrewMember } from './YirCrewMember.ts';
import type { YirCrewPerson } from './YirCrewPerson.ts';
import { toYirCrewPerson } from './toYirCrewPerson.ts';

type UseYirCrewProps = {
  year: number;
  crew: ReadonlyArray<YirCrewMember>;
};

async function fetchCrewPerson({
  client,
  member,
  year,
}: {
  client: QueryClient;
  member: YirCrewMember;
  year: number;
}): Promise<YirCrewPerson | null> {
  const [detail, profile] = await Promise.all([
    fetchYirQuery({
      client,
      options: yirDetailQuery({ slug: member.slug, year }),
    }),
    fetchYirQuery({ client, options: userProfileQuery({ slug: member.slug }) }),
  ]);
  if (!detail) return null;

  return toYirCrewPerson({
    detail,
    name: member.name,
    avatar: profile?.avatar ?? null,
  });
}

/**
 * The crew's years, for the viewer to stand next to. Emits once every member
 * has settled, so the board never reshuffles; a member whose year cannot be
 * read is left out.
 */
export function useYirCrew({ year, crew }: UseYirCrewProps): {
  people: Observable<ReadonlyArray<YirCrewPerson>>;
} {
  const client = useQueryClient();

  return {
    people: from(
      Promise.all(
        crew.map((member) => fetchCrewPerson({ client, member, year })),
      ),
    ).pipe(map((people) => people.filter((person) => person !== null))),
  };
}
