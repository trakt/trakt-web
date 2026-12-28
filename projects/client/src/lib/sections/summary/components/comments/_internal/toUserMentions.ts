import type { RichTextMention } from '$lib/components/rich-text/RichTextMention.ts';
import { SEO_ORIGIN } from '$lib/features/seo/seoOrigin.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';

const TAGGABLE_NAME = /^\w(?:[\w.-]*\w)?$/;

type ToUserMentionsProps = {
  users: ReadonlyArray<UserProfile>;
  group: string;
};

export function toUserMentions({
  users,
  group,
}: ToUserMentionsProps): ReadonlyArray<RichTextMention> {
  return users.flatMap(({ username, slug, name, avatar, isDeleted }) => {
    if (!slug || isDeleted) return [];

    const tag = `@${TAGGABLE_NAME.test(username) ? username : slug}`;

    return [
      {
        name: tag,
        href: `${SEO_ORIGIN}${UrlBuilder.profile.user(slug)}`,
        detail: name.full || undefined,
        imageUrl: avatar.url,
        searchText: `${tag} ${username} ${name.full}`,
        group,
      },
    ];
  });
}
