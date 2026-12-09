/** A credit that has a face: a published character render, or a stand-in still. */
export type ManyFacesEntry = {
  movieId: number;
  character: string;
  title: string;
  year: number;
  source: 'render' | 'still';
};
