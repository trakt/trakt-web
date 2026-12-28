import type { RichTextMention } from '$lib/components/rich-text/RichTextMention.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { episodePeopleQuery } from '$lib/requests/queries/episode/episodePeopleQuery.ts';
import { moviePeopleQuery } from '$lib/requests/queries/movies/moviePeopleQuery.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { showPeopleQuery } from '$lib/requests/queries/shows/showPeopleQuery.ts';
import { friendsQuery } from '$lib/requests/queries/users/friendsQuery.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';
import { combineLatest, map, type Observable, of } from 'rxjs';
import type { CommentTypeProps } from '../CommentsProps.ts';
import { toMediaMentions } from './toMediaMentions.ts';
import { toUserMentions } from './toUserMentions.ts';

export type MediaMentionSource = { slug: string } & CommentTypeProps;

const toPeopleQuery = (source: MediaMentionSource) => {
  if (source.type === 'movie') {
    return moviePeopleQuery({ slug: source.slug });
  }

  if (source.type === 'episode') {
    return episodePeopleQuery({
      slug: source.slug,
      season: source.season,
      episode: source.episode,
    });
  }

  return showPeopleQuery({ slug: source.slug });
};

export function useMediaMentions(
  source$: Observable<MediaMentionSource>,
  threadMembers$: Observable<ReadonlyArray<UserProfile>> = of([]),
) {
  const people = useQuery(source$.pipe(map(toPeopleQuery)));
  const friends = useQuery(friendsQuery({ slug: 'me' }));

  return {
    mentions: combineLatest([threadMembers$, friends, people]).pipe(
      map(
        ([
          $threadMembers,
          $friends,
          $people,
        ]): ReadonlyArray<RichTextMention> => {
          const friendList = $friends.data ?? [];
          const thread = $threadMembers.map(
            (member) => friendList.find(({ id }) => id === member.id) ?? member,
          );

          return dedupe(
            ({ href }) => href,
            [
              ...toUserMentions({ users: thread, group: 'thread' }),
              ...toUserMentions({ users: friendList, group: 'friends' }),
              ...($people.data ? toMediaMentions($people.data) : []),
            ],
          );
        },
      ),
    ),
  };
}
