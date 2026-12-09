import type { YirEditorialCredit } from '../editorial/YirEditorialCredit.ts';

export type YirAwardId =
  | 'highest-rated-show'
  | 'highest-rated-movie'
  | 'most-watched-show'
  | 'most-watched-movie'
  | 'most-rewatched'
  | 'most-divisive'
  | 'loved-anyway'
  | 'most-binged'
  | 'best-comeback'
  | 'most-anticipated';

/**
 * The number that won the category, in the unit it was judged on:
 * a 0-10 rating, a viewer count, plays per viewer, the spread of ratings
 * (standard deviation on the 1-10 scale), a season-over-season rating jump,
 * or how many people are waiting for it.
 */
export type YirAwardStat =
  | { readonly kind: 'rating'; readonly value: number }
  | { readonly kind: 'watchers'; readonly value: number }
  | { readonly kind: 'plays-per-watcher'; readonly value: number }
  | { readonly kind: 'spread'; readonly value: number }
  | {
      readonly kind: 'season-jump';
      readonly value: number;
      readonly previous: number;
    }
  | { readonly kind: 'anticipation'; readonly value: number };

/** One community category of the year and the title that won it. */
export type YirAward = {
  readonly id: YirAwardId;
  /** Only a show can win it (seasons, episodes, binges). */
  readonly isTvOnly: boolean;
  readonly winner: YirEditorialCredit & {
    readonly year: number;
    readonly poster: HttpsUrl;
  };
  readonly stat: YirAwardStat;
};
