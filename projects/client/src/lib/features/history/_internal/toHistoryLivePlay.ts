import type { NowPlayingItem } from '$lib/requests/models/NowPlayingItem.ts';
import type { HistoryLivePlay } from './models/HistoryLivePlay.ts';

export function toHistoryLivePlay(nowPlaying: NowPlayingItem): HistoryLivePlay {
  const { startedAt, expiresAt } = nowPlaying;
  const common = { id: nowPlaying.media.id, watchedAt: startedAt };

  if (nowPlaying.type === 'movie') {
    return {
      entry: {
        ...common,
        key: `live-movie-${nowPlaying.media.id}`,
        type: 'movie',
        movie: nowPlaying.media,
      },
      startedAt,
      expiresAt,
    };
  }

  return {
    entry: {
      ...common,
      key: `live-episode-${nowPlaying.media.id}`,
      type: 'episode',
      episode: nowPlaying.media,
      show: nowPlaying.show,
    },
    startedAt,
    expiresAt,
  };
}
