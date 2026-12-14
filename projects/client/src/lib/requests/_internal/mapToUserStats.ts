import type { UserStats } from '$lib/requests/models/UserStats.ts';
import type { UserStatsResponse } from '$lib/requests/queries/users/userStatsQuery.ts';

export function mapToUserStats(response: UserStatsResponse): UserStats {
  return {
    movies: {
      plays: response.movies.plays,
      watched: response.movies.watched,
      minutes: response.movies.minutes,
      ratings: response.movies.ratings,
      comments: response.movies.comments,
    },
    shows: {
      watched: response.shows.watched,
      ratings: response.shows.ratings,
      comments: response.shows.comments,
    },
    seasons: {
      ratings: response.seasons.ratings,
      comments: response.seasons.comments,
    },
    episodes: {
      plays: response.episodes.plays,
      watched: response.episodes.watched,
      minutes: response.episodes.minutes,
      ratings: response.episodes.ratings,
      comments: response.episodes.comments,
    },
    network: {
      friends: response.network.friends ?? null,
      followers: response.network.followers,
      following: response.network.following,
    },
    ratings: {
      total: response.ratings.total,
      distribution: response.ratings.distribution,
    },
    progress: response.progress
      ? {
          started: response.progress.started,
          finished: response.progress.finished,
          dropped: response.progress.dropped,
        }
      : null,
    lists: response.lists ?? null,
    listComments: response.list_comments ?? 0,
    totalMinutes:
      response.total_minutes ??
      response.movies.minutes + response.episodes.minutes,
    totalPlays:
      response.total_plays ?? response.movies.plays + response.episodes.plays,
  };
}
