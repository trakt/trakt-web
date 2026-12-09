import { MovieMatrixResponseMock } from '$mocks/data/summary/movies/matrix/MovieMatrixResponseMock.ts';
import { UserProfileHarryResponseMock } from '$mocks/data/users/response/UserProfileHarryResponseMock.ts';
import type { UserCommentResponse } from '@trakt/api';

export const UserMovieCommentsPageOneResponseMock: UserCommentResponse[] = [
  {
    type: 'movie',
    movie: MovieMatrixResponseMock,
    comment: {
      id: 9001,
      comment: 'Still holds up.',
      gif: null,
      spoiler: false,
      review: false,
      parent_id: 0,
      created_at: '2025-06-01T10:00:00.000Z',
      updated_at: '2025-06-01T10:00:00.000Z',
      replies: 0,
      likes: 0,
      user_rating: 9,
      user_stats: { rating: 9, play_count: 2, completed_count: 2 },
      user: UserProfileHarryResponseMock,
    },
  },
];
