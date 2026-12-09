import type { CastMember } from '$lib/requests/models/MediaCrew.ts';

export function withoutPortrait({
  portrait: _portrait,
  ...member
}: CastMember): CastMember {
  return member;
}
