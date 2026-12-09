/** A returning show: its faces, how much it was watched, and its next episode. */
export type YirComingBackShow = Readonly<{
  key: string;
  slug: string;
  title: string;
  poster: string;
  /** A landscape still, not the fanart the most watched #1 already shows. */
  artwork: string;
  plays: number;
  season: number | null;
  /** The next episode's number; 1 means a season premiere. */
  episode: number | null;
  airDate: Date | null;
}>;
