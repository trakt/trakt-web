import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';
import type {
  MediaCredit,
  MediaCredits,
} from '$lib/requests/models/MediaCredits.ts';
import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { CareerTitle } from './models/CareerTitle.ts';

const POSITION_ORDER: ReadonlyArray<CrewPosition> = [
  'directing',
  'created by',
  'creator',
  'writing',
  'acting',
  'narrator',
  'production',
  'editing',
  'camera',
  'sound',
  'visual effects',
  'art',
  'costume & make-up',
  'lighting',
  'crew',
  'unknown',
];

type Role = { position: CrewPosition; media: MediaEntry; year: number };

function toRank(position: CrewPosition) {
  const index = POSITION_ORDER.indexOf(position);
  return index === -1 ? POSITION_ORDER.length : index;
}

const GUEST_SPOT_EPISODES = 2;

/*
  A show credit carries the show's premiere year, not the episode's, so a
  one-off guest spot on Law & Order lands in 1990 whenever it aired. Those, and
  self appearances (award broadcasts, talk shows), are left out.
*/
function isGuestSpot({ media, episodeCount }: MediaCredit) {
  return (
    media.type === 'show' &&
    episodeCount != null &&
    episodeCount <= GUEST_SPOT_EPISODES
  );
}

function toRoles(credits: MediaCredits | Nil): Role[] {
  return [...(credits?.entries() ?? [])]
    .filter(([position]) => position !== 'self')
    .flatMap(([position, list]) =>
      list
        .filter((credit) => !isGuestSpot(credit))
        .flatMap(({ media }) =>
          media.year != null && media.year > 0
            ? [{ position, media, year: media.year }]
            : [],
        ),
    );
}

function toCareerTitle(roles: ReadonlyArray<Role>): CareerTitle | undefined {
  const lead = roles
    .toSorted((a, b) => toRank(a.position) - toRank(b.position))
    .at(0);
  if (!lead) return undefined;

  const { media, position, year } = lead;
  return {
    key: media.key,
    type: media.type,
    slug: media.slug,
    title: media.title,
    year,
    position,
  };
}

/** One entry per title the person worked on, named by their lead role. */
export function toCareerTitles(
  credits: ReadonlyArray<MediaCredits | Nil>,
): CareerTitle[] {
  const roles = credits.flatMap(toRoles);

  return [...Map.groupBy(roles, (role) => role.media.key).values()]
    .map(toCareerTitle)
    .filter((title): title is CareerTitle => title != null)
    .toSorted(
      (a, b) =>
        a.year - b.year ||
        toRank(a.position) - toRank(b.position) ||
        a.title.localeCompare(b.title),
    );
}
