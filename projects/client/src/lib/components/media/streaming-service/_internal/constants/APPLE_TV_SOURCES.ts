/*
  Apple TV draws its built-in mark, but stays out of WELL_KNOWN_SERVICES:
  that list also groups the streaming filter, which keeps the Apple TV store,
  Apple TV+ and its Amazon channel apart.
*/
export const APPLE_TV_SOURCES: ReadonlyArray<string> = [
  'apple_tv',
  'apple_tv_plus',
];
