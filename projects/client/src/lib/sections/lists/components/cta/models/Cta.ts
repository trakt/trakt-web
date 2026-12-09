import type { MediaType } from '$lib/requests/models/MediaType.ts';

export type CtaType =
  | 'up-next'
  | 'start-watching'
  | 'released'
  | 'upcoming'
  | 'personal-activity'
  | 'watchlist'
  | 'favorites'
  | 'social'
  | 'personal-list'
  | 'smart-list'
  | 'progress'
  | 'recommended'
  | 'ratings'
  | 'reviews'
  | 'library';

type CtaAction = {
  disabled: boolean;
  onClick: () => void;
};

type MediaTypeCta = Extract<
  CtaType,
  | 'watchlist'
  | 'favorites'
  | 'up-next'
  | 'upcoming'
  | 'start-watching'
  | 'personal-activity'
  | 'smart-list'
  | 'progress'
  | 'recommended'
  | 'ratings'
  | 'reviews'
  | 'library'
>;

type CtaMap = {
  [K in CtaType]: K extends MediaTypeCta
    ? { type: K; mediaType?: MediaType }
    : K extends 'personal-list'
      ? { type: K; action: CtaAction; mediaType?: MediaType }
      : { type: K };
};

export type Cta = CtaMap[CtaType];

export type MediaCta = Exclude<
  Cta,
  { type: 'social' } | { type: 'personal-list' } | { type: 'smart-list' }
>;

export type ListCta = Extract<
  Cta,
  { type: 'personal-list' } | { type: 'smart-list' }
>;
export type SocialCta = Extract<Cta, { type: 'social' }>;
