/** A show left part-way, with the episode waiting and how far along it was. */
export type YirUnfinishedShow = Readonly<{
  key: string;
  slug: string;
  title: string;
  poster: string;
  season: number;
  episode: number;
  completed: number;
  total: number;
  lastWatchedAt: Date;
}>;
