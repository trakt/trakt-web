import type { MediaSocial } from '$lib/requests/models/MediaSocial.ts';
import type { SocialActivityEntry } from '../models/SocialActivityEntry.ts';
import { mapToSocialActivityEntries } from './mapToSocialActivityEntries.ts';

type SocialLineEntry = SocialActivityEntry | { key: string; type: 'shared' };

type ToSocialLineEntriesProps = {
  entry: MediaSocial | Nil;
  isShared: boolean;
};

/**
 * The facts on a person's line. Having shared the title with you outranks
 * having watched or saved it, so it takes their place and leaves what they
 * thought of it.
 */
export function toSocialLineEntries({
  entry,
  isShared,
}: ToSocialLineEntriesProps): SocialLineEntry[] {
  const activities = entry ? mapToSocialActivityEntries(entry) : [];
  if (!isShared) return activities;

  return [
    { key: 'shared', type: 'shared' },
    ...activities.filter(({ type }) => type === 'rating' || type === 'review'),
  ];
}
