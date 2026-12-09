import type { Genre } from '@trakt/api';

/*
  One oklch hue per genre, picked for what the genre feels like (blood red
  for horror, cold teal for science fiction, sand for western).
*/
export const genreHues: Readonly<Record<Genre, number>> = {
  action: 30,
  adventure: 75,
  animation: 325,
  anime: 5,
  biography: 245,
  children: 170,
  comedy: 100,
  crime: 280,
  documentary: 210,
  drama: 50,
  family: 190,
  fantasy: 300,
  history: 80,
  holiday: 145,
  horror: 22,
  musical: 340,
  mystery: 265,
  romance: 355,
  'science-fiction': 200,
  superhero: 255,
  suspense: 290,
  thriller: 15,
  war: 120,
  western: 60,
};
