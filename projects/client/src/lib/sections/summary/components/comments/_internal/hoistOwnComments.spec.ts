import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { MovieHereticCommentsMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticCommentsMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { hoistOwnComments } from './hoistOwnComments.ts';

const template = assertDefined(
  MovieHereticCommentsMappedMock.at(0),
  'Expected a mocked comment',
);

function commentBy(id: number, authorId: number): MediaComment {
  return {
    ...template,
    id,
    key: `comment-${id}`,
    user: { ...template.user, id: authorId },
  };
}

const ME = 42;

describe('util: hoistOwnComments', () => {
  describe('when the page carries the review', () => {
    it('should pin the only own review to the front', () => {
      const comments = [commentBy(1, 7), commentBy(2, ME), commentBy(3, 9)];

      expect(
        hoistOwnComments({ comments, userId: ME }).map((c) => c.id),
      ).toEqual([2, 1, 3]);
    });

    it('should keep the api order on both sides of the split', () => {
      const comments = [
        commentBy(1, 7),
        commentBy(2, ME),
        commentBy(3, 9),
        commentBy(4, ME),
      ];

      expect(
        hoistOwnComments({ comments, userId: ME }).map((c) => c.id),
      ).toEqual([2, 4, 1, 3]);
    });

    it('should return the same list when nothing is owned', () => {
      const comments = [commentBy(1, 7), commentBy(2, 9)];

      expect(hoistOwnComments({ comments, userId: ME })).toBe(comments);
    });

    it('should return the same list while signed out', () => {
      const comments = [commentBy(1, 7), commentBy(2, 9)];

      expect(hoistOwnComments({ comments, userId: 0 })).toBe(comments);
    });

    it('should be a no-op on an empty list', () => {
      expect(hoistOwnComments({ comments: [], userId: ME })).toEqual([]);
    });
  });

  describe('when the review is only known from the side', () => {
    const ownReview = commentBy(99, ME);

    it('should inject it at the front of a page that lacks it', () => {
      const comments = [commentBy(1, 7), commentBy(2, 9)];

      expect(
        hoistOwnComments({ comments, userId: ME, ownReview }).map((c) => c.id),
      ).toEqual([99, 1, 2]);
    });

    it('should inject it into an empty page', () => {
      expect(
        hoistOwnComments({ comments: [], userId: ME, ownReview }).map(
          (c) => c.id,
        ),
      ).toEqual([99]);
    });

    it('should not duplicate it once its page loads', () => {
      const comments = [commentBy(1, 7), commentBy(99, ME), commentBy(2, 9)];

      expect(
        hoistOwnComments({ comments, userId: ME, ownReview }).map((c) => c.id),
      ).toEqual([99, 1, 2]);
    });

    it('should prefer the page copy over the injected one', () => {
      const fresh = { ...commentBy(99, ME), likeCount: 12 };
      const comments = [fresh, commentBy(1, 7)];

      expect(hoistOwnComments({ comments, userId: ME, ownReview }).at(0)).toBe(
        fresh,
      );
    });

    it('should keep other own reviews from the page alongside it', () => {
      const comments = [commentBy(1, 7), commentBy(2, ME)];

      expect(
        hoistOwnComments({ comments, userId: ME, ownReview }).map((c) => c.id),
      ).toEqual([99, 2, 1]);
    });
  });
});
