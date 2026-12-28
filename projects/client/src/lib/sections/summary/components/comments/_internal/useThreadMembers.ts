import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { combineLatest, map } from 'rxjs';
import { useCommentReplies } from '../drawers/useCommentReplies.ts';
import { toThreadMembers } from './toThreadMembers.ts';

export function useThreadMembers(comment: MediaComment) {
  const { list } = useCommentReplies({ id: comment.id });
  const { user } = useUser();

  return combineLatest([list, user]).pipe(
    map(([$replies, $user]) =>
      toThreadMembers({ comment, replies: $replies, currentUserId: $user.id }),
    ),
  );
}
