import type { ManyFacesEntry } from './ManyFacesEntry.ts';

/*
  PROTOTYPE ONLY. No endpoint lists which of a person's characters have a
  render, so the hand reads this list. `render` faces load from the portrait
  CDN; `still` faces are cropped film frames served from
  static/prototype/many-faces (excluded from git, never to ship) until
  Portrait Studio renders them.
*/
export const manyFacesPrototype: Readonly<
  Record<string, ReadonlyArray<ManyFacesEntry>>
> = {
  'michael-caine': [
    {
      movieId: 8678,
      character: 'Lt. Gonville Bromhead',
      title: 'Zulu',
      year: 1964,
      source: 'still',
    },
    {
      movieId: 9250,
      character: 'Harry Palmer',
      title: 'The Ipcress File',
      year: 1965,
      source: 'still',
    },
    {
      movieId: 9499,
      character: 'Alfie Elkins',
      title: 'Alfie',
      year: 1966,
      source: 'still',
    },
    {
      movieId: 5714,
      character: 'Charlie Croker',
      title: 'The Italian Job',
      year: 1969,
      source: 'still',
    },
    {
      movieId: 980,
      character: 'Jack Carter',
      title: 'Get Carter',
      year: 1971,
      source: 'still',
    },
    {
      movieId: 823,
      character: 'Milo Tindle',
      title: 'Sleuth',
      year: 1972,
      source: 'still',
    },
    {
      movieId: 813,
      character: 'Peachy Carnehan',
      title: 'The Man Who Would Be King',
      year: 1975,
      source: 'still',
    },
    {
      movieId: 24706,
      character: 'Dr. Frank Bryant',
      title: 'Educating Rita',
      year: 1983,
      source: 'still',
    },
    {
      movieId: 5358,
      character: 'Lawrence Jamieson',
      title: 'Dirty Rotten Scoundrels',
      year: 1988,
      source: 'still',
    },
    {
      movieId: 4067,
      character: 'Thomas Fowler',
      title: 'The Quiet American',
      year: 2002,
      source: 'still',
    },
    {
      movieId: 661,
      character: 'Nigel Powers',
      title: 'Austin Powers in Goldmember',
      year: 2002,
      source: 'still',
    },
    {
      movieId: 7707,
      character: 'Garth',
      title: 'Secondhand Lions',
      year: 2003,
      source: 'still',
    },
    {
      movieId: 228,
      character: 'Alfred',
      title: 'Batman Begins',
      year: 2005,
      source: 'render',
    },
    {
      movieId: 851,
      character: 'Cutter',
      title: 'The Prestige',
      year: 2006,
      source: 'render',
    },
    {
      movieId: 120,
      character: 'Alfred',
      title: 'The Dark Knight',
      year: 2008,
      source: 'render',
    },
    {
      movieId: 16662,
      character: 'Stephen Miles',
      title: 'Inception',
      year: 2010,
      source: 'render',
    },
    {
      movieId: 34073,
      character: 'Alfred',
      title: 'The Dark Knight Rises',
      year: 2012,
      source: 'render',
    },
    {
      movieId: 102156,
      character: 'Professor Brand',
      title: 'Interstellar',
      year: 2014,
      source: 'render',
    },
    {
      movieId: 128888,
      character: 'Arthur',
      title: 'Kingsman: The Secret Service',
      year: 2015,
      source: 'render',
    },
    {
      movieId: 427989,
      character: 'Crosby',
      title: 'Tenet',
      year: 2020,
      source: 'render',
    },
    {
      movieId: 758443,
      character: 'Bernard Jordan',
      title: 'The Great Escaper',
      year: 2023,
      source: 'still',
    },
  ],
};
