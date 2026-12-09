/** One face in a person's hand of faces: a character they played, or their own photo. */
export type ManyFace = {
  key: string;
  src: string;
  character: string | null;
  title: string | null;
  year: number | null;
  movieId: number | null;
};
