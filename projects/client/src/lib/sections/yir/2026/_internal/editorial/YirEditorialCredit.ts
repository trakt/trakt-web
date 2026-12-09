/** A release an editorial pick points at: a film, or one season of a show. */
export type YirEditorialCredit =
  | {
      readonly type: 'movie';
      readonly id: number;
      readonly slug: string;
      readonly title: string;
    }
  | {
      readonly type: 'show';
      readonly id: number;
      readonly slug: string;
      readonly title: string;
      readonly season: number;
    };
