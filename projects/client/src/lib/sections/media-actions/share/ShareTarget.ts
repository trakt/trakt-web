export type ShareTarget =
  | { type: 'movie' | 'show'; slug: string }
  | { type: 'season'; showSlug: string; season: number }
  | { type: 'episode'; showSlug: string; season: number; episode: number };
