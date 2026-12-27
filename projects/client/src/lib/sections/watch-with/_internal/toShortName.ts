import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { toDisplayableName } from '$lib/utils/profile/toDisplayableName.ts';

type NamedUser = Pick<UserProfile, 'username' | 'name'>;

export function toShortName(
  user: NamedUser,
  group: ReadonlyArray<NamedUser>,
): string {
  const { first } = user.name;
  const isShared = group.filter(({ name }) => name.first === first).length > 1;

  return first && !isShared ? first : toDisplayableName(user);
}
