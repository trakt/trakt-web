/** A season finished fast, ready to show: the run plus its show's face. */
export type YirFastestFinishRun = Readonly<{
  key: string;
  slug: string;
  title: string;
  poster: string;
  season: number;
  episodes: number;
  spanMs: number;
}>;
