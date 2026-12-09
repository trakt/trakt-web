import type { YirEditorialCredit } from './YirEditorialCredit.ts';

type YirTrendTitle = Extract<YirEditorialCredit, { type: 'movie' }> & {
  readonly poster: HttpsUrl;
};

type YirTrend = {
  readonly id: 'bw' | 'grey' | 'boat' | 'twins' | 'bossy' | 'killing';
  readonly kind: 'poster' | 'story' | 'title';
  readonly titles: ReadonlyArray<YirTrendTitle>;
};

type YirBusiestPerson = {
  readonly id: number;
  readonly slug: string;
  readonly name: string;
  readonly headshot: HttpsUrl;
  readonly credits: ReadonlyArray<YirEditorialCredit>;
};

/**
 * Picks that are the same for every viewer: the year's trends and the actors
 * who appeared in the most of its releases.
 */
export type YirEditorial = {
  readonly year: number;
  readonly trends: ReadonlyArray<YirTrend>;
  readonly busiest: {
    readonly movies: ReadonlyArray<YirBusiestPerson>;
    readonly shows: ReadonlyArray<YirBusiestPerson>;
  };
};
