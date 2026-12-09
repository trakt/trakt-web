import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { UserProfileHarryResponseMock } from '$mocks/data/users/response/UserProfileHarryResponseMock.ts';
import type { UserCommentResponse } from '@trakt/api';

export const UserMovieCommentsPageTwoResponseMock: UserCommentResponse[] = [
  {
    type: 'movie',
    movie: MovieHereticResponseMock,
    comment: {
      id: 8001,
      comment: 'Hugh Grant is a delight as the world’s most polite villain.',
      gif: null,
      spoiler: false,
      review: true,
      parent_id: 0,
      created_at: '2024-11-09T10:00:00.000Z',
      updated_at: '2024-11-09T10:00:00.000Z',
      replies: 0,
      likes: 3,
      user_rating: 8,
      user_stats: { rating: 8, play_count: 1, completed_count: 1 },
      user: UserProfileHarryResponseMock,
    },
  },
];
