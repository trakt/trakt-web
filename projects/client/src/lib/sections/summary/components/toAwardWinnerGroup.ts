import * as m from '$lib/features/i18n/messages.ts';
import type { PersonAwardWin } from '$lib/sections/summary/components/awards/models/PersonAwardWin.ts';
import { toAwardWinDescription } from '$lib/sections/summary/components/awards/toAwardWinDescription.ts';
import type { CreditGroup } from '$lib/sections/summary/models/CreditGroup.ts';

type AwardWinnerGroupProps = {
  groups: ReadonlyArray<CreditGroup>;
  awardWins: ReadonlyMap<string, PersonAwardWin>;
};

/**
 * Winners the credits leave out - a film's songwriters, its editor - as a
 * section of their own under Crew, since the credits only carry directors,
 * writers and creators. Anyone already credited keeps their own row.
 */
export function toAwardWinnerGroup({
  groups,
  awardWins,
}: AwardWinnerGroupProps): CreditGroup | null {
  const credited = new Set(
    groups.flatMap((group) => group.members.map((member) => member.key)),
  );

  const members = [...awardWins.values()]
    .filter((win) => !credited.has(win.person.slug))
    .map((win) => ({
      key: win.person.slug,
      name: win.person.name,
      description: toAwardWinDescription(win),
      headshot: win.person.headshot,
    }));

  if (members.length === 0) return null;

  return {
    id: 'award-winners',
    type: 'crew',
    label: m.header_award_winners(),
    pillLabel: m.drawer_meta_info_crew(),
    members,
  };
}
