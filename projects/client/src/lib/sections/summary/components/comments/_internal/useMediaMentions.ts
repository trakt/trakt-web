import type { RichTextMention } from '$lib/components/rich-text/RichTextMention.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { episodePeopleQuery } from '$lib/requests/queries/episode/episodePeopleQuery.ts';
import { moviePeopleQuery } from '$lib/requests/queries/movies/moviePeopleQuery.ts';
import { showPeopleQuery } from '$lib/requests/queries/shows/showPeopleQuery.ts';
import { friendsQuery } from '$lib/requests/queries/users/friendsQuery.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import type { CommentTypeProps } from '../CommentsProps.ts';
import { toFriendMentions } from './toFriendMentions.ts';
import { toMediaMentions } from './toMediaMentions.ts';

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

export function useMediaMentions(source$: Observable<MediaMentionSource>) {
  const people = useQuery(source$.pipe(map(toPeopleQuery)));
  const friends = useQuery(friendsQuery({ slug: 'me' }));

  return {
    mentions: combineLatest([friends, people]).pipe(
      map(
        ([$friends, $people]): ReadonlyArray<RichTextMention> => [
          ...toFriendMentions($friends.data ?? []),
          ...($people.data ? toMediaMentions($people.data) : []),
        ],
      ),
    ),
  };
}
