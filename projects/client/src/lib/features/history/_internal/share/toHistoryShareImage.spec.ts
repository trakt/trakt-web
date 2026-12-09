import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import {
  EPISODE_COVER_PLACEHOLDER,
  MEDIA_COVER_LARGE_PLACEHOLDER,
  MEDIA_POSTER_PLACEHOLDER,
} from '$lib/utils/assets.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toHistoryShareImage } from './toHistoryShareImage.ts';

const BACKDROP = 'https://media.trakt.tv/movies/heretic/fanart.webp';
const POSTER = 'https://media.trakt.tv/movies/heretic/poster.webp';
const STILL = 'https://media.trakt.tv/episodes/silo/screenshot.webp';
const SHOW_POSTER = 'https://media.trakt.tv/shows/silo/poster.webp';

type ImageProps = { cover: string | Nil; poster: string };

function toMovieEntry({ cover, poster }: ImageProps): HistoryEntry {
  return {
    id: 1,
    key: 'movie-1',
    type: 'movie',
    watchedAt: new Date(),
    movie: {
      ...MovieHereticMappedMock,
      cover: { url: { medium: cover as HttpsUrl, thumb: cover as HttpsUrl } },
      poster: {
        url: { medium: poster as HttpsUrl, thumb: poster as HttpsUrl },
      },
    },
  };
}

function toEpisodeEntry({ cover, poster }: ImageProps): HistoryEntry {
  return {
    id: 2,
    key: 'episode-2',
    type: 'episode',
    watchedAt: new Date(),
    episode: { ...EpisodeSiloMappedMock, cover: { url: cover as HttpsUrl } },
    show: {
      ...ShowSiloMappedMock,
      poster: {
        url: { medium: poster as HttpsUrl, thumb: poster as HttpsUrl },
      },
    },
  };
}

describe('util: toHistoryShareImage', () => {
  it('should use the movie poster even when a backdrop exists', () => {
    expect(
      toHistoryShareImage(toMovieEntry({ cover: BACKDROP, poster: POSTER })),
    ).toEqual({ url: POSTER, kind: 'poster' });
  });

  it('should use the show poster for an episode even when a still exists', () => {
    expect(
      toHistoryShareImage(
        toEpisodeEntry({ cover: STILL, poster: SHOW_POSTER }),
      ),
    ).toEqual({ url: SHOW_POSTER, kind: 'poster' });
  });

  it('should fall back to the backdrop when the movie has no poster', () => {
    expect(
      toHistoryShareImage(
        toMovieEntry({ cover: BACKDROP, poster: MEDIA_POSTER_PLACEHOLDER }),
      ),
    ).toEqual({ url: BACKDROP, kind: 'backdrop' });
  });

  it('should fall back to the episode still when the show has no poster', () => {
    expect(
      toHistoryShareImage(
        toEpisodeEntry({ cover: STILL, poster: MEDIA_POSTER_PLACEHOLDER }),
      ),
    ).toEqual({ url: STILL, kind: 'still' });
  });

  it('should treat placeholder images as missing', () => {
    expect(
      toHistoryShareImage(
        toMovieEntry({
          cover: MEDIA_COVER_LARGE_PLACEHOLDER,
          poster: MEDIA_POSTER_PLACEHOLDER,
        }),
      ),
    ).toBeNull();

    expect(
      toHistoryShareImage(
        toEpisodeEntry({
          cover: EPISODE_COVER_PLACEHOLDER,
          poster: MEDIA_POSTER_PLACEHOLDER,
        }),
      ),
    ).toBeNull();
  });

  it('should return nothing when every image is missing', () => {
    expect(
      toHistoryShareImage(
        toMovieEntry({ cover: null, poster: MEDIA_POSTER_PLACEHOLDER }),
      ),
    ).toBeNull();
  });
});
