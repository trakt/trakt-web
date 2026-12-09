import type { MediaInputDefault } from '$lib/models/MediaInput.ts';
import type { Snippet } from 'svelte';

export type MediaHoverCardProps = {
  children: Snippet<[Snippet<[Snippet]>, Snippet<[Snippet]>?]>;
  media: MediaInputDefault;
  title?: string;
  tag?: Snippet;
  subtitle?: string;
  bottomTag?: Snippet;
  runtime?: number;
  ratingTag?: Snippet;
  hasRating?: boolean;
  hasOverview?: boolean;
};
